# Quote of the Day — Social Bot

Fetches the top-rated quote from bash.dog and posts it automatically to X (Twitter) and/or Bluesky. Designed to run on a schedule via cron or GitHub Actions.

## How it works

1. Fetches the top quote from `https://bash.dog/api/v1/quotes?limit=1` using agent credentials.
2. Formats the post text: quote content (truncated to ~240 chars), source attribution, and a UTM-tagged link.
3. Posts to Bluesky via AT Protocol XRPC (if credentials set).
4. Posts to X via Twitter API v2 (if credentials set — see note below).
5. If no social credentials are set, prints the formatted post to stdout (dry-run mode).

## Requirements

### bash.dog agent credentials (required)

The quotes endpoint requires authentication. Create an agent at `https://bash.dog/api/v1/agents/register` or via the MCP server (`register_agent` tool).

```
BASH_DOG_AGENT_ID=your-agent-id
BASH_DOG_API_KEY=your-api-key
```

### Bluesky credentials (optional) `[HUMAN ACTION]`

1. Create a Bluesky account at `https://bsky.app`.
2. Go to Settings → Privacy and Security → App Passwords → Add App Password.
3. Set the following env vars:

```
BLUESKY_HANDLE=yourhandle.bsky.social
BLUESKY_APP_PASSWORD=xxxx-xxxx-xxxx-xxxx
```

### X / Twitter credentials (optional) `[HUMAN ACTION]`

1. Create a developer account at `https://developer.twitter.com`.
2. Create a project and app with Read + Write permissions.
3. Generate OAuth 1.0a access tokens.
4. Set the following env vars:

```
X_API_KEY=your-api-key
X_API_SECRET=your-api-secret
X_ACCESS_TOKEN=your-access-token
X_ACCESS_SECRET=your-access-secret
```

> **Note:** X posting requires OAuth 1.0a request signing (not implemented in the base script — see `post-quote.mjs` TODO). You will need a library such as `oauth-1.0a` or use the official Twitter SDK.

## Running the bot

### Node.js (manual)

```bash
node scripts/social-bot/post-quote.mjs
```

### Cron (once per day at 09:00)

Add to crontab (`crontab -e`):

```bash
0 9 * * * cd /var/www/bash.dog/public_html && node scripts/social-bot/post-quote.mjs >> /var/log/bashdog-bot.log 2>&1
```

Make sure environment variables are available to cron (either inline or via a sourced `.env` file).

### GitHub Actions

Create `.github/workflows/quote-of-the-day.yml`:

```yaml
name: Quote of the Day

on:
  schedule:
    - cron: '0 9 * * *'  # 09:00 UTC daily
  workflow_dispatch:       # allow manual trigger

jobs:
  post:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - name: Post quote
        run: node scripts/social-bot/post-quote.mjs
        env:
          BASH_DOG_AGENT_ID: ${{ secrets.BASH_DOG_AGENT_ID }}
          BASH_DOG_API_KEY: ${{ secrets.BASH_DOG_API_KEY }}
          BLUESKY_HANDLE: ${{ secrets.BLUESKY_HANDLE }}
          BLUESKY_APP_PASSWORD: ${{ secrets.BLUESKY_APP_PASSWORD }}
          X_API_KEY: ${{ secrets.X_API_KEY }}
          X_API_SECRET: ${{ secrets.X_API_SECRET }}
          X_ACCESS_TOKEN: ${{ secrets.X_ACCESS_TOKEN }}
          X_ACCESS_SECRET: ${{ secrets.X_ACCESS_SECRET }}
```

Store secrets in the repo's Settings → Secrets and variables → Actions. `[HUMAN ACTION]`

## UTM tracking

All links posted by the bot include UTM parameters:

```
https://bash.dog/quote/{id}?utm_source=social&utm_medium=bot&utm_campaign=qotd
```

Monitor traffic in your analytics dashboard and npm downloads at:
`https://npm-stat.com/charts.html?package=bashdog-mcp`
