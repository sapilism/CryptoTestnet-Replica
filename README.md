# CryptoTestnet Replica — educational demo

Independent Telegram bot + Mini App with fictional test balances. Not the original bot. No blockchain, wallet, exchange, payment, or real-fund connections.

## Quick Cloudflare deploy
1. Import this repository into Cloudflare Workers & Pages as a Worker.
2. Build command: leave empty. Deploy command: `npx wrangler deploy`.
3. Add variables/secrets: `BOT_TOKEN`, `ADMIN_ID`, `WEBHOOK_SECRET`, and `APP_URL` (your Worker URL + `/app`).
4. Set Telegram webhook to `https://YOUR-WORKER.workers.dev/telegram/YOUR_WEBHOOK_SECRET`.

## Commands
- `/start`, `/menu`
- `/give 10000 USDT` — only the Telegram account matching `ADMIN_ID` can use it.

## Important
This quick-start build stores demo balances in Worker memory only. They can reset when the Worker instance is recycled or traffic is routed elsewhere. Add persistent storage (KV or D1) later for durable balances. Some menu sections are UI previews, not full implementations.
