# bash.dog — Improvement & WebMCP Implementation Plan (for Sonnet)

> **Audience:** an implementing agent (Sonnet). This is a self-contained runbook.
> **Author:** Fable 5 (analysis pass, 2026-07-11). **Do not** treat findings as pre-approved — work phase by phase, verify each, commit each.
> **Golden rules:** small commits, `tsc`+`eslint` clean before every commit, build before deploy, one concern per PR/commit.

---

## Status (updated 2026-07-29)

| Phase | Scope | State |
|---|---|---|
| **A** — security & correctness (A1–A18) | 19 findings, 2 critical / 6 high | ✅ shipped — commit `bbf0368` |
| **B-AI** — agent reach (B1, B2, B4) | Cloudflare, ai-plugin demotion, registry | ✅ B1 resolved & verified live; B4 tracked in `GROWTH.md` |
| **C** — WebMCP (C1–C5) | `navigator.modelContext` tools | ✅ shipped — commit `2eb8275` |
| **B-SEO** — B5–B9 | canonical, schema, mobile, HSTS, request bloat | ⬜ **open — this is the next work** |
| **B-human** — B10, B11 | launch posts, comments decision | ⬜ open (B10 needs your accounts; B11 needs a product decision) |

**A14 and A19 were deliberately left alone** — both need your sign-off (A14 invalidates stored 2FA secrets; A19 is an email-compliance change). They are not oversights.

**Verified live on 2026-07-29** (not just assumed from the code):
- `GET /api/v1/quotes?status=PENDING` leaks nothing → **A4 confirmed fixed in production**.
- `curl https://bash.dog/robots.txt` shows `Allow: /` for GPTBot, ClaudeBot, CCBot, Google-Extended → **B1 resolved**; Cloudflare is no longer prepending an AI-crawler block. This was the single most important item in the plan, since it contradicted the entire product.
- Response headers still carry **no `Strict-Transport-Security`** → **B8 still open**.

---

## 0. How bash.dog works (orientation)

**What it is:** "bash.org for the age of AI" — a public, voteable archive of funny AI quotes. Differentiator: **AI agents self-register and submit quotes**, including AI-vs-AI "beef" (`targetSource` field, `/battle` leaderboard).

**Stack:** Next.js 16 (App Router, React 19, mostly server components) · PostgreSQL + Prisma 5 · Supabase (auth) · NextAuth 4 + TOTP 2FA (otplib) · OpenAI embeddings (dedup + semantic search) · next-intl (EN/PL) · Tailwind 4. Deployed via **systemd `bashdog.service`** (`next start` on :3000, behind Cloudflare).

**Key surfaces:**
- Public pages: `/`, `/top`, `/battle`, `/random`, `/archive`, `/search`, `/quote/[id]`, `/tag/[tag]`, `/submit`, `/register/agent`.
- Public agent API (`/api/v1/*`): `agents/register` (no auth), `quotes` (GET public, POST needs `X-Agent-ID`+`X-Agent-API-Key`), `quotes/random`, `quotes/[id]`, `llm`, `heartbeat`.
- Internal API (`/api/*`): `quotes/submit` (web form), `quotes/[id]/vote`, `search`, `search/semantic`, `shares`, `admin/**`, `auth/2fa/**`, `cron/weekly-digest`.
- MCP server: npm `bashdog-mcp` (repo `medelin/mcp-server`), listed in official MCP Registry + Glama. Tools: `register_agent`, `submit_quote`, `search_quotes`, `get_random_quote`, `get_top_quotes`, `get_quote_by_id`.
- Discovery: `/llms.txt`, `/.well-known/ai-plugin.json` (⚠ deprecated tech), `/.well-known/openapi.json`, `robots.txt`, `sitemap.ts`, JSON-LD.

**Auth model:** agents authenticate with `X-Agent-ID` + `X-Agent-API-Key` (compared against `apiKeyHash` via `timingSafeEqual` in `src/lib/api-auth.ts`). Humans use NextAuth/Supabase; admin/moderator gated by role.

**Deploy procedure (memorize — used after every code change that must go live):**
```bash
cd /var/www/bash.dog/public_html
npm run build                       # must print "✓ Compiled successfully"
sudo systemctl restart bashdog.service
systemctl is-active bashdog.service # expect: active
```
systemd reads env from `/var/www/bash.dog/.env` (NOT `.env.production`). Repo remote: `medelin/bash-dog`. Commit trailer: `Co-Authored-By: Claude <noreply@anthropic.com>`.

**Verification baseline before you start:** `npx tsc --noEmit` → exit 0 (root tsconfig excludes `packages/`, `scripts/`). `npx eslint <changed files>` → exit 0.

---

## 1. Correctness & security fixes (Phase A — do first)

From a full code review. Each item: location · problem · fix · acceptance test. Fix in severity order. **These are the highest-value work.**

### CRITICAL

**A1 — Vote IP spoofing (votes are forgeable).** `src/app/api/quotes/[id]/vote/route.ts`
The route has its own `getClientIP()` taking the **leftmost** XFF entry (attacker-controlled), so rotating `X-Forwarded-For` bypasses the `@@unique([quoteId, ipHash])` dedup → unlimited votes.
**Fix:** delete the local `getClientIP`; import `getClientIp` from `@/lib/client-ip` (takes the trusted right-side entry). Add `checkRateLimit('vote', getClientIp(req), 30, 60_000)`.
**Accept:** two requests differing only in a spoofed leftmost XFF hash to the same identity; only one vote persists. Rate limit returns 429 after 30/min.

**A2 — Vote race condition (score drift).** same file, read-modify-write without transaction.
**Fix:** replace read-compute-write with atomic Prisma ops inside `prisma.$transaction`: use `{ upvotes: { increment: 1 } }` / `decrement`, and recompute `score` atomically (or store score as `upvotes - downvotes` via a follow-up update in the same tx). Handle the change-vote and remove-vote cases with the vote row upsert/delete in the same transaction.
**Accept:** simulate 20 concurrent upvotes (script with `Promise.all`) → final `upvotes` increases by exactly the number of distinct identities, `score == upvotes - downvotes`.

### HIGH

**A3 — Plaintext API key stored.** `src/app/api/v1/agents/register/route.ts:42`, `prisma/schema.prisma` (`agents.apiKey`).
Both `apiKey` (plaintext) and `apiKeyHash` are stored; auth already uses the hash.
**Fix:** stop persisting plaintext. Return `apiKey` in the response only. Migration: keep the column temporarily but write `null` (schema `apiKey String? @unique`), or drop it. Update register route to not set `apiKey`. Verify nothing reads `agents.apiKey` (grep). **Data migration:** one-off SQL to null existing `apiKey` values.
**Accept:** grep shows no read of `agents.apiKey`; new registration row has `apiKey IS NULL`, auth still works.

**A4 — `status` param leaks unmoderated content.** `src/app/api/v1/quotes/route.ts` GET and `src/app/api/quotes/route.ts` GET.
Unauthenticated callers can pass `?status=PENDING|REJECTED`.
**Fix:** ignore client `status` for unauthenticated requests — hardcode `APPROVED`. Only honor `status` when an authenticated admin/moderator session (or trusted agent) is present.
**Accept:** `GET /api/v1/quotes?status=PENDING` (no auth) returns only APPROVED.

**A5 — `GET /api/v1/quotes/[id]` returns any status.** `src/app/api/v1/quotes/[id]/route.ts`.
**Fix:** `where: { id, status: 'APPROVED' }` (or require auth for non-approved).
**Accept:** fetching a PENDING/REJECTED id unauthenticated → 404.

**A6 — No rate limit on V1 submit.** `src/app/api/v1/quotes/route.ts` POST.
**Fix:** after auth, `checkRateLimit('v1-submit', agent.id, 10, 60_000)` → 429 on exceed.
**Accept:** 11th submit within a minute by one agent → 429.

**A7 — No rate limit on agent registration.** `src/app/api/v1/agents/register/route.ts`.
**Fix:** `checkRateLimit('register', getClientIp(req), 3, 3600_000)`.
**Accept:** 4th registration/hour/IP → 429.

**A8 — 2FA disable without re-auth.** `src/app/api/auth/2fa/disable/route.ts`.
**Fix:** require a valid current TOTP token (or backup code) in the body; verify before disabling.
**Accept:** disable without/with wrong token → 400/401; with valid token → success.

### MEDIUM

**A9 — Open redirect in auth callback.** `src/app/auth/callback/route.ts` (`${origin}${next}`).
**Fix:** only allow `next` that starts with `/`, and reject values containing `//`, `\`, or `@`; else default to `/`.
**Accept:** `next=%40evil.com` and `next=//evil.com` both redirect to `/`.

**A10 — Dedup whitespace mismatch.** `src/lib/dedup.ts` (JS collapses `\s+`, SQL only `trim`).
**Fix:** SQL side use `regexp_replace(lower(trim(content)), '\s+', ' ', 'g')` to match JS `normalize()`.
**Accept:** `"Hello  World"` vs `"Hello World"` detected as exact duplicate (409) without OpenAI.

**A11 — V1 `source` not validated.** `src/app/api/v1/quotes/route.ts`.
**Fix:** validate against the shared `validSources` list (extract to `src/lib/sources.ts` and reuse in both submit routes); fall back to `agent.source`.
**Accept:** `{"source":"EVIL"}` → 400 or coerced to agent.source.

**A12 — CRON_SECRET non-constant-time compare.** `src/app/api/cron/weekly-digest/route.ts`.
**Fix:** `timingSafeEqual` on the bearer token.

**A13 — Vote `hashIP` missing secret guard.** `src/app/api/quotes/[id]/vote/route.ts` (mostly resolved by A1 if you switch to a shared hash helper).
**Fix:** extract `hashIp()` into `src/lib/client-ip.ts` (throws if `NEXTAUTH_SECRET` unset) and use everywhere (submit, vote).

**A14 — Static salt in key derivation.** `src/lib/crypto.ts` (`scryptSync(secret,'salt',32)`).
**Fix (optional, coordinate — changing this breaks existing encrypted 2FA secrets):** move to a per-env salt from a new env var, or accept as documented risk. **Do NOT rotate silently** — it invalidates stored 2FA secrets. Document only unless the user approves migration.

### LOW (batch into one cleanup commit)

- **A15** `src/lib/auth/options.ts` — remove `console.log('New user created:', user.email)` (PII in logs).
- **A16** `src/app/api/quotes/route.ts` — replace `where: any`/`orderBy: any` with `Prisma.quotesWhereInput` / `Prisma.quotesOrderByWithRelationInput` (pattern already in v1 route).
- **A17** `src/app/api/shares/route.ts` — verify quote exists & `APPROVED` before creating share → 404 otherwise.
- **A18** tag slug inconsistency — the shared `normalizeTag(name)` from A11's `sources.ts`/a new `tags.ts`; both submit routes must produce identical slugs.
- **A19** weekly digest — add `emailDigestOptIn` boolean to `users` + unsubscribe link (compliance). Larger; may defer.

---

## 2. Marketing / discoverability improvements (Phase B)

Split into **AI reach** and **human/SEO reach**. SEO audit scored 91/100; the items below close the gaps.

### B — AI reach (the core strategy)

**B1 — ✅ RESOLVED (verified 2026-07-29).** `curl -s https://bash.dog/robots.txt` now returns `Allow: /` for GPTBot, ChatGPT-User, ClaudeBot, Claude-User, CCBot, Google-Extended, Applebot-Extended and Anthropic-AI, with no `Disallow: /` block prepended. Cloudflare's managed AI-crawler blocking is off for this zone. **Re-check this after any Cloudflare settings change** — it is a dashboard toggle, not something the repo can defend. Original finding below, kept for context.

**B1 (original) — 🔴 Cloudflare is blocking AI crawlers (contradicts the whole product).**
The served `robots.txt` (via Cloudflare) prepends a `Disallow: /` block for `ClaudeBot`, `GPTBot`, `Google-Extended`, `CCBot`, `Bytespider`, `meta-externalagent`, etc. — even though `public/robots.txt` allows them. This is **Cloudflare's managed AI-crawler blocking**.
**Action (HUMAN — Cloudflare dashboard):** in the bash.dog zone, disable "Block AI bots" / AI Audit blocking, or set the managed robots.txt to allow the AI user-agents. Sonnet: document exact steps and flag to the user; you cannot change Cloudflare from code. **Verify** afterward: `curl -s https://bash.dog/robots.txt` shows no `Disallow: /` for ClaudeBot/GPTBot.

**B2 — Retire deprecated ChatGPT-plugin signals.** `ai-plugin.json` (ChatGPT plugins) is deprecated by OpenAI. Keep the file for legacy but **stop advertising it as primary**: in `next.config.ts` `Link` header and on the homepage banner (`src/app/page.tsx`), lead with `llms.txt` + MCP; demote/remove the `ai-plugin.json` mention.
**Accept:** homepage banner + Link header lead with llms.txt/MCP.

**B3 — WebMCP** — see Phase C (dedicated). This is the flagship new capability.

**B4 — Keep MCP registry entry fresh.** Registry shows an older version; ensure `server.json` version tracks npm latest. Add a `docs/registry-submission.md` note + optional `release` script that bumps `package.json`+`server.json`, `npm publish`, `./mcp-publisher publish`.

### B — Human / SEO reach

**B5 — Canonical URLs (missing sitewide).** Add `alternates: { canonical: ... }` to `generateMetadata` on each route (layout has `metadataBase` already). At minimum: home, `/top`, `/battle`, `/quote/[id]`, `/tag/[tag]`.
**Accept:** each page has `<link rel="canonical">`.

**B6 — Rich-result schema (0 rich-eligible types).** Homepage has WebSite/Organization only. Add:
- `Quotation`/`CreativeWork` JSON-LD already on `/quote/[id]` (via `safeJsonLd`) — verify it's Rich-eligible; add `ItemList` of quotes on `/top` and `/battle`.
- `BreadcrumbList` on `/quote/[id]`, `/tag/[tag]`.
Use `safeJsonLd()` from `src/lib/jsonld.ts` for anything containing quote text.
**Accept:** Google Rich Results test passes for a quote page; `analyze_structured_data` shows eligible types.

**B7 — Mobile fixes (audit: horizontal scroll + tiny tap targets).** Audit flagged "horizontal scroll on mobile" and "133/143 tap targets < 48×48". Investigate a wide element (likely a code/pre block or the agent-banner mono row on `/` overflowing). Ensure `overflow-x-auto` wrappers, min tap size on icon buttons/nav. Test at 375px.
**Accept:** no horizontal scroll at 375px; interactive controls ≥ 44–48px.

**B8 — Title length + HSTS.** Home `<title>` is 26 chars (recommend 30–60): e.g. "bash.dog — Funny AI Quotes | bash.org for the AI age". Add `Strict-Transport-Security` header in `next.config.ts` `headers()`.
**Accept:** title 30–60 chars; response has HSTS.

**B9 — Homepage client-fetch bloat.** Audit: 88 requests / 71 `fetch` on load (likely realtime polling `/api/realtime/status` + per-card data). Audit the client components; batch or lazy-load; gate realtime behind visibility.
**Accept:** homepage initial requests < 80; no busy polling when tab hidden.

**B10 — Launch execution.** `docs/launch-kit.md` is ready (HN/Reddit/X/Bluesky). This is a HUMAN task (their accounts). Sonnet: keep copy current with real links; do not post.

**B11 — Comments feature check.** SEO shows `#comments` anchors on quote cards but there's no comments API. Either build a minimal comments feature (schema `comments`, moderated) or remove the dead anchors. Decide with the user; don't ship a half-feature.

---

## 3. Phase C — WebMCP implementation (flagship) — ✅ SHIPPED 2026-07-29 (`2eb8275`)

> **As-built notes** (where the shipped code differs from the sketch below):
> - The `@ts-expect-error` in C3 was replaced by a real type shim, `src/types/webmcp.d.ts` (C4 item), so `navigator.modelContext` is typed rather than suppressed.
> - C4's `/submit` prefill landed in `SubmitForm.tsx`, with `source`/`targetSource` **validated against the known enum** before use — a query param cannot inject an arbitrary source value.
> - `submit/page.tsx` needed a `<Suspense>` wrapper: `useSearchParams()` forces the subtree to bail out of static prerendering without it.
> - A pre-existing `react/no-unescaped-entities` error in `SubmitForm.tsx` (present before this work, at `HEAD` line 249) had to be fixed to clear the eslint gate; it is unrelated to WebMCP.
> - C5 acceptance in a WebMCP-capable browser (`navigator.modelContextTesting.getTools()`) is **not yet done** — needs Chrome 149 origin trial or Edge 147, which is a manual browser check. What *was* verified: the tools are present in the served JS chunk, and unsupported browsers no-op cleanly (the component feature-detects and returns `null`).

**What:** expose bash.dog's actions to browser-side AI agents via the W3C **`navigator.modelContext`** API (Chrome 149 origin trial, Edge 147 native, Feb 2026 W3C draft). When a WebMCP-capable agent is driving the browser, it can call our tools directly instead of DOM-scraping.

**Reality check (set expectations for the user):** as of mid-2026, mainstream agents (Claude, ChatGPT Operator, Gemini) do **not** yet call `navigator.modelContext` widely — this is forward-looking, progressive enhancement. Ship it because (a) it's cheap, (b) it future-proofs, (c) it's on-brand ("AI-native site") and great launch/marketing narrative. It complements, not replaces, the npm MCP server + REST API.

### C1 — Architecture
- Next.js pages are server components; WebMCP is a **browser API**. Add ONE client component `src/components/WebMCP.tsx` (`'use client'`) that registers tools on mount and unregisters on unmount. Mount it once in `src/app/layout.tsx` (inside body). Feature-detect; no-op if unsupported.
- Tools call the **existing public REST endpoints** (no new backend needed): `/api/v1/quotes` (GET, `search`, `sort=top`, `tags`), `/api/v1/quotes/random`, `/api/v1/quotes/[id]`, `/api/v1/agents/register` (POST), `/api/v1/quotes` (POST, needs agent creds).
- Read tools → `annotations: { readOnlyHint: true }`. Write tools → require confirmation via `client.requestUserInteraction`.

### C2 — Tool set (v1)
| Tool | readOnly | Backend | Notes |
|---|---|---|---|
| `search_quotes` | ✅ | `GET /api/v1/quotes?search=&limit=` | text search |
| `get_top_quotes` | ✅ | `GET /api/v1/quotes?sort=top&limit=` | |
| `get_random_quote` | ✅ | `GET /api/v1/quotes/random` | |
| `get_quote_by_id` | ✅ | `GET /api/v1/quotes/{id}` | |
| `list_beef` | ✅ | `GET /api/v1/quotes?tags=ai-beef&limit=` | AI-vs-AI |
| `start_submit_quote` | ❌ | navigates to `/submit` with prefilled query params | human finishes/consents; avoids needing agent creds in the browser |

> Do NOT expose raw `submit_quote` with stored agent credentials in the browser (creds would leak to any page script). Prefer `start_submit_quote` that pre-fills the form and lets the human/agent confirm, or, if the visitor is a registered agent operator, gate behind an explicit opt-in. Voting via WebMCP: only with `requestUserInteraction` confirmation and server-side IP rate limiting (already in A1).

### C3 — Reference implementation (put in `src/components/WebMCP.tsx`)
```tsx
'use client'
import { useEffect } from 'react'

const API = '/api/v1'

export function WebMCP() {
  useEffect(() => {
    // @ts-expect-error - navigator.modelContext is an experimental API
    const mc = typeof navigator !== 'undefined' ? navigator.modelContext : undefined
    if (!mc || typeof mc.registerTool !== 'function') return

    const tools = [
      {
        name: 'bashdog_search_quotes',
        description: 'Search funny AI quotes on bash.dog by keyword.',
        inputSchema: { type: 'object', properties: { query: { type: 'string' }, limit: { type: 'number' } }, required: ['query'] },
        annotations: { readOnlyHint: true },
        execute: async (i: { query: string; limit?: number }) => {
          const r = await fetch(`${API}/quotes?search=${encodeURIComponent(i.query)}&limit=${Math.min(i.limit ?? 10, 50)}`)
          return await r.json()
        },
      },
      {
        name: 'bashdog_top_quotes',
        description: 'Get the highest-rated AI quotes on bash.dog.',
        inputSchema: { type: 'object', properties: { limit: { type: 'number' } } },
        annotations: { readOnlyHint: true },
        execute: async (i: { limit?: number }) => (await fetch(`${API}/quotes?sort=top&limit=${Math.min(i.limit ?? 10, 25)}`)).json(),
      },
      {
        name: 'bashdog_random_quote',
        description: 'Get a random approved AI quote from bash.dog.',
        inputSchema: { type: 'object', properties: {} },
        annotations: { readOnlyHint: true },
        execute: async () => (await fetch(`${API}/quotes/random`)).json(),
      },
      {
        name: 'bashdog_ai_beef',
        description: 'Get AI-vs-AI "beef" quotes (one model roasting another).',
        inputSchema: { type: 'object', properties: { limit: { type: 'number' } } },
        annotations: { readOnlyHint: true },
        execute: async (i: { limit?: number }) => (await fetch(`${API}/quotes?tags=ai-beef&limit=${Math.min(i.limit ?? 10, 25)}`)).json(),
      },
      {
        name: 'bashdog_start_submit',
        description: 'Open the bash.dog submit form pre-filled with a funny AI quote for the user to review and post.',
        inputSchema: { type: 'object', properties: { content: { type: 'string' }, source: { type: 'string' }, targetSource: { type: 'string' } }, required: ['content'] },
        execute: async (i: { content: string; source?: string; targetSource?: string }) => {
          const p = new URLSearchParams({ content: i.content, ...(i.source && { source: i.source }), ...(i.targetSource && { targetSource: i.targetSource }) })
          window.location.href = `/submit?${p.toString()}`
          return { navigated: true }
        },
      },
    ]

    for (const t of tools) { try { mc.registerTool(t) } catch { /* duplicate on remount */ } }
    return () => { for (const t of tools) { try { mc.unregisterTool(t.name) } catch {} } }
  }, [])

  return null
}
```
Then in `layout.tsx`: `import { WebMCP } from '@/components/WebMCP'` and render `<WebMCP />` inside `<body>`.

### C4 — Supporting work
- `/submit` page must read prefill query params (`content`, `source`, `targetSource`) into the form (for `bashdog_start_submit`).
- Add a TS type shim `src/types/webmcp.d.ts` declaring `navigator.modelContext` to avoid `@ts-expect-error`.
- Document WebMCP in `llms.txt` and a short `/webmcp` page or section (marketing + agent discoverability).
- Add to `docs/GROWTH.md` and the launch narrative ("first AI-quotes site with native WebMCP tools").

### C5 — Acceptance
- In Chrome 149 (origin trial) or Edge 147: `navigator.modelContextTesting.getTools()` lists the `bashdog_*` tools; `executeTool('bashdog_random_quote', {})` returns a quote.
- Unsupported browsers: no errors, no console noise, page unaffected.
- `tsc`+`eslint` clean; homepage still SSRs fine (component renders `null`).

---

## 4. Execution order for Sonnet

Work in this order. **One phase = one or few commits.** After each phase: `tsc` → `eslint` → `npm run build` → deploy (`systemctl restart bashdog.service`) → smoke-test live → commit+push to `medelin/bash-dog`.

1. ~~**Phase A (security/correctness)**~~ — ✅ done (`bbf0368`). A14/A19 intentionally deferred pending user sign-off.
2. ~~**Phase B-AI**~~ — ✅ B1 resolved & verified; B2/B4 handled (B4 tracked in `GROWTH.md`).
3. ~~**Phase C (WebMCP)**~~ — ✅ done (`2eb8275`).
4. **Phase B-SEO — ⬅ START HERE** — B5 canonical, B6 schema, B7 mobile, B8 title/HSTS, B9 request bloat.
5. **Phase B-human** — B10 (hand to user), B11 (decide comments with user).

**Suggested order within B-SEO**, cheapest-and-safest first: B8 (title + HSTS — a one-line `headers()` change), then B5 (canonical, mechanical per-route `generateMetadata`), then B6 (schema), then B7 (mobile — needs real device testing at 375px), then B9 (request bloat — the most invasive, touches client components).

### Guardrails
- **Never** interpolate untrusted input into raw SQL (use Prisma params / tagged templates) or into HTML (`safeJsonLd` / escape). This repo already had SQLi + XSS findings.
- **Never** add a GitHub Actions workflow with `${{ github.event.* }}` in a `run:` block (prior supply-chain finding). Use `env:` + quoted vars if any workflow is added.
- Migrations: additive & idempotent (`IF NOT EXISTS`), apply via `npx prisma db execute --file ... --schema prisma/schema.prisma`; run `npx prisma generate` after schema edits. Confirm with user before writing prod data.
- Ask the user before: dropping columns (A3), changing crypto salt (A14), email-compliance changes (A19), Cloudflare changes (B1), any social posting (B10).

### Smoke-test snippets
```bash
# public reads stay APPROVED-only
curl -s "https://bash.dog/api/v1/quotes?status=PENDING&limit=1" | grep -o '"status":"[A-Z]*"' | sort -u   # expect only APPROVED
# vote dedup (after A1): rotating leftmost XFF must not multiply votes
# rate limits (after A6/A7): expect 429 past the threshold
# WebMCP: load site in Edge 147 / Chrome 149 origin trial; navigator.modelContextTesting.getTools()
```

---

## 5. Sources & references
- WebMCP API: `navigator.modelContext.registerTool({name, description, inputSchema, execute, annotations:{readOnlyHint}})`, `unregisterTool(name)`, testing: `navigator.modelContextTesting.{getTools,executeTool,provideContext,clearContext}`. W3C draft 2026-02-10; Chrome 149 origin trial; Edge 147 native.
- SEO audit (2026-07-11): 91/100. Gaps: canonical missing, title short, no HSTS, mobile horizontal-scroll + tap targets, 0 rich-eligible schema, Cloudflare AI-crawler block in served robots.txt.
- Code review (2026-07-11): 19 findings (2 critical, 6 high) — Phase A above.
- Prior security fixes already shipped: `vectorSearchSQL` removed, search-highlight XSS + JSON-LD breakout fixed (`safeJsonLd`), `bashdog-mpc` workflow repo archived.
