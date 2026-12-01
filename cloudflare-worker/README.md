# Secure Telegram lead intake

This Worker receives lead form submissions from the static website and sends them to the institute Telegram chat. The Telegram bot token is stored as a Cloudflare secret and is never shipped to the browser.

## Deploy

1. Install Wrangler and authenticate: `npx wrangler login`.
2. From this directory, set the secret: `npx wrangler secret put TELEGRAM_BOT_TOKEN`.
3. Deploy: `npx wrangler deploy`.
4. Copy the deployed Worker URL (for example, `https://math-teacher-kw-leads.<your-account>.workers.dev`).
5. In the repository root, set `window.LEAD_API_URL` in `lead-config.js` to `https://...workers.dev/api/leads`, then commit and deploy the site.
6. Test a submission and verify that Telegram receives the lead.

The chat ID is configured in `wrangler.toml`. The bot must already have permission to message the target chat. Rotate the previously exposed bot token in @BotFather before setting the new token as the Worker secret.

## Notes

- The Worker only accepts requests from math-teacher-kw.com and www.math-teacher-kw.com.
- Name and phone are required. Email and address are optional.
- A honeypot field filters basic bot submissions. For production traffic, add Cloudflare rate limiting/WAF rules to the Worker route.
- This repository change does not deploy the Worker or configure Cloudflare account secrets automatically.
