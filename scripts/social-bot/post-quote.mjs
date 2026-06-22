#!/usr/bin/env node
/**
 * post-quote.mjs — bash.dog "Quote of the Day" social bot
 *
 * Fetches the top quote from bash.dog and posts it to Bluesky and/or X.
 * Requires Node.js 18+ (built-in fetch).
 *
 * Usage:
 *   node scripts/social-bot/post-quote.mjs
 *
 * No bash.dog credentials needed — it reads the public LLM API.
 *
 * Optional env vars (at least one set needed to actually post):
 *   BLUESKY_HANDLE       — e.g. yourhandle.bsky.social
 *   BLUESKY_APP_PASSWORD — Bluesky app password
 *   X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN, X_ACCESS_SECRET
 */

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

const BASH_DOG_API = 'https://bash.dog/api/v1';
const UTM = '?utm_source=social&utm_medium=bot&utm_campaign=qotd';
const MAX_POST_LENGTH = 240;

// ---------------------------------------------------------------------------
// Step 1: Fetch the top quote (public, no auth)
// ---------------------------------------------------------------------------

/**
 * Fetch a quote-of-the-day from bash.dog via the public API.
 * Pulls the top-scored quotes and picks one at random for daily variety
 * (so a daily cron doesn't post the same #1 quote every time). No auth needed.
 * @returns {Promise<{id: string, content: string, source?: string, score: number}>}
 */
async function fetchTopQuote() {
  const res = await fetch(`${BASH_DOG_API}/quotes?sort=top&limit=30`, {
    headers: { 'Content-Type': 'application/json' },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch quotes: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  const quotes = Array.isArray(data) ? data : data.quotes ?? data.data ?? [];

  if (!quotes.length) {
    throw new Error('No quotes returned from bash.dog API.');
  }

  // Random pick among the top-scored quotes for daily variety.
  return quotes[Math.floor(Math.random() * quotes.length)];
}

// ---------------------------------------------------------------------------
// Step 3: Format post text
// ---------------------------------------------------------------------------

/**
 * Format the quote into a social post string.
 * Truncates content to fit within MAX_POST_LENGTH, leaving room for link.
 * @param {{id: string, content: string, source?: string}} quote
 * @returns {string}
 */
function formatPost(quote) {
  const quoteUrl = `https://bash.dog/quote/${quote.id}${UTM}`;
  const source = quote.source ? `— ${quote.source}` : '';

  // Reserve space for newlines, source attribution, and URL
  const overhead = `\n\n${source}\n${quoteUrl}`.length;
  const maxContent = MAX_POST_LENGTH - overhead;

  let content = quote.content ?? '';
  if (content.length > maxContent) {
    content = content.slice(0, maxContent - 1) + '…';
  }

  const parts = [`"${content}"`];
  if (source) parts.push(source);
  parts.push(quoteUrl);

  return parts.join('\n');
}

// ---------------------------------------------------------------------------
// Step 4: Post to Bluesky (AT Protocol XRPC)
// ---------------------------------------------------------------------------

/**
 * Post text to Bluesky using the AT Protocol XRPC API.
 * @param {string} text
 * @returns {Promise<void>}
 */
async function postToBluesky(text) {
  const handle = process.env.BLUESKY_HANDLE;
  const appPassword = process.env.BLUESKY_APP_PASSWORD;

  if (!handle || !appPassword) {
    // Caller should check before calling; this is a safety guard
    throw new Error('Bluesky credentials not set.');
  }

  const pdsUrl = 'https://bsky.social';

  // 1. Create session (get access token)
  const sessionRes = await fetch(`${pdsUrl}/xrpc/com.atproto.server.createSession`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: handle,
      password: appPassword,
    }),
  });

  if (!sessionRes.ok) {
    const err = await sessionRes.text();
    throw new Error(`Bluesky login failed: ${sessionRes.status} — ${err}`);
  }

  const session = await sessionRes.json();
  const { accessJwt, did } = session;

  // 2. Create post record
  const recordRes = await fetch(`${pdsUrl}/xrpc/com.atproto.repo.createRecord`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessJwt}`,
    },
    body: JSON.stringify({
      repo: did,
      collection: 'app.bsky.feed.post',
      record: {
        $type: 'app.bsky.feed.post',
        text: text,
        createdAt: new Date().toISOString(),
      },
    }),
  });

  if (!recordRes.ok) {
    const err = await recordRes.text();
    throw new Error(`Bluesky post failed: ${recordRes.status} — ${err}`);
  }

  const record = await recordRes.json();
  console.log(`Posted to Bluesky: ${record.uri}`);
}

// ---------------------------------------------------------------------------
// Step 5: Post to X / Twitter (TODO)
// ---------------------------------------------------------------------------

/**
 * Post text to X (Twitter) using Twitter API v2.
 *
 * TODO: X posting requires OAuth 1.0a request signing, which is non-trivial
 * to implement without a library. To implement:
 *   - Use the `oauth-1.0a` npm package (or Twitter's official SDK).
 *   - Sign a POST to https://api.twitter.com/2/tweets with the four
 *     X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN, X_ACCESS_SECRET env vars.
 *
 * This function is intentionally a no-op stub so the script does not crash
 * when X credentials are set.
 *
 * @param {string} _text
 * @returns {Promise<void>}
 */
async function postToX(_text) {
  // TODO: implement OAuth 1.0a signing and POST to https://api.twitter.com/2/tweets
  console.log('X posting is not yet implemented (requires oauth-1.0a library). Skipping.');
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  // Fetch quote
  let quote;
  try {
    quote = await fetchTopQuote();
  } catch (err) {
    console.error(`Error fetching quote: ${err.message}`);
    process.exit(1);
  }

  const postText = formatPost(quote);

  const hasBluesky = !!(process.env.BLUESKY_HANDLE && process.env.BLUESKY_APP_PASSWORD);
  const hasX = !!(
    process.env.X_API_KEY &&
    process.env.X_API_SECRET &&
    process.env.X_ACCESS_TOKEN &&
    process.env.X_ACCESS_SECRET
  );

  // Dry-run if no social credentials configured
  if (!hasBluesky && !hasX) {
    console.log('No social credentials set. Dry-run output:\n');
    console.log('---');
    console.log(postText);
    console.log('---');
    console.log(
      '\nSet BLUESKY_HANDLE + BLUESKY_APP_PASSWORD and/or X credentials to post for real.'
    );
    process.exit(0);
  }

  // Post to Bluesky
  if (hasBluesky) {
    try {
      await postToBluesky(postText);
    } catch (err) {
      console.error(`Bluesky error: ${err.message}`);
    }
  }

  // Post to X
  if (hasX) {
    try {
      await postToX(postText);
    } catch (err) {
      console.error(`X error: ${err.message}`);
    }
  }
}

main();
