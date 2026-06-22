#!/usr/bin/env bash
# Daily "quote of the day" poster for bash.dog. Creds live in /var/www/bash.dog/social-bot.env (not in git).
set -a; source "/var/www/bash.dog/social-bot.env"; set +a
cd /var/www/bash.dog/public_html
exec "/usr/bin/node" scripts/social-bot/post-quote.mjs
