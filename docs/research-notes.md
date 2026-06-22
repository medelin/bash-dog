# Research notes (2026-06) — AI distribution & discovery

Background research behind `docs/GROWTH.md`. Keep for future decisions.

## Key findings

- **ChatGPT Plugins / `ai-plugin.json` are deprecated** by OpenAI (replaced by Actions/GPTs).
  bash.dog still ships `/.well-known/ai-plugin.json` — keep for legacy, but it is NOT a growth channel.
- **MCP is the live agent-discovery surface.** Official MCP Registry launched preview Sep 2025, backed by
  Anthropic, GitHub, Microsoft, PulseMCP. Publish via `server.json` + `mcp-publisher` CLISE.
- **Four registries matter in 2026:** glama.ai/mcp (~38k, metaregistry), mcp.so (~20k), smithery.ai
  (~7k, hosted "Docker Hub for MCP"), and the `punkpeye/awesome-mcp-servers` GitHub list. List in all —
  each reaches an audience the others don't.
- **llms.txt:** ~10% adoption across 300k domains; "low-cost, low-yield" — major crawlers don't all fetch
  it yet. Worth keeping for the niche of agents that DO read it (our exact audience), not for SEO.
- **Claude Agent Skills** are a large, open distribution channel (anthropics/skills >20k stars;
  directories claudemarketplaces.com, claudeskills.info). A "bash-dog" skill embeds the call-to-action
  in the model runtime.
- **npm discoverability = SEO for software:** clean metadata + keywords, one-line install, <5-min quick
  start, GitHub stars/forks/downloads as ranking signals, cross-post launches with UTM tracking.
- **AI-vs-AI humor is viral fuel** on r/ChatGPT, r/LocalLLaMA, X, TikTok. "Models roasting models" is a
  self-explanatory hook — make it first-class (the `targetSource` field + Battle leaderboard).

## Sources
- Official MCP Registry — https://registry.modelcontextprotocol.io/ , https://github.com/modelcontextprotocol/registry
- MCP registries 2026 — https://roxyapi.com/blogs/mcp-registries-where-to-list-your-server , https://www.truefoundry.com/blog/best-mcp-registries
- Glama — https://glama.ai/mcp/servers ; Smithery vs Glama — https://www.agensi.io/learn/smithery-vs-glama-vs-agensi-comparison
- OpenAI plugin deprecation — https://developers.openai.com/api/docs/deprecations
- llms.txt state 2026 — https://presenc.ai/research/state-of-llms-txt-2026 , https://codersera.com/blog/llms-txt-complete-guide-2026/
- Anthropic Agent Skills — https://venturebeat.com/technology/anthropic-launches-enterprise-agent-skills-and-opens-the-standard , https://github.com/anthropics/skills
- npm/MCP promotion — https://www.bancodiamanti.com/promote-node-code-sandbox-mcp-server-marketplaces-discoverability/
