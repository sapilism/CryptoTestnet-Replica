# CryptoTestnet Replica — educational demo

Independent Telegram bot + Mini App with fictional test balances. This is not the original CryptoTestnetBot and does not connect to blockchains, wallets, exchanges, payment systems, or real funds.

## Cloudflare deployment
1. Create a Workers KV namespace named `BOT_DATA`.
2. Copy its namespace ID into `wrangler.toml`, replacing `REPLACE_WITH_KV_NAMESPACE_ID`.
3. In the Worker settings, add secrets/variables:
   - `BOT_TOKEN`: token from BotFather (secret)
   - `WEBHOOK_SECRET`: a long random secret string (secret)
   - `ADMIN_ID`: your numeric Telegram user ID
4. Deploy with `npx wrangler deploy`.
5. Set the Telegram webhook to:
   `https://YOUR-WORKER.workers.dev/telegram/YOUR_WEBHOOK_SECRET`
   Use Telegram's setWebhook API from a private browser/API tool; never publish the token.
6. Open `https://YOUR-WORKER.workers.dev/app` for the Mini App.

## Commands
- `/start`, `/menu`
- `/give 10000 USDT` — only the Telegram account whose ID equals `ADMIN_ID` can use it. It adds fictional demo units.

## Notes
The menu includes Wallet, Market, Exchange, Checks, Invoices, Subscriptions, History, and Settings. Several sections are interface previews and are not fully implemented yet. This is a starter version, not a feature-complete clone.
