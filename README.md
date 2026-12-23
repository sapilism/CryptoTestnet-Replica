# CryptoTestnet Replica (educational demo)

An independent Telegram testnet-style demo. It does not connect to blockchains, wallets, exchanges, payment providers, or real funds. All balances and operations are fictional.

## Features
- Telegram bot menu: Wallet, Market, Exchange, Checks, Invoices, Subscriptions, History, Settings.
- Fictional test balances for USDT, TON, BTC, DOGE, LTC, ETH, BNB, TRX, and USDC.
- Demo faucet and simulated exchanges/transfers only.
- Private admin command: `/give AMOUNT [ASSET]`, restricted to `ADMIN_ID`.
- Telegram Mini App frontend in `webapp/`.

## Run
1. Use Python 3.11+.
2. Install: `pip install -r requirements.txt`
3. Set environment variables:
   - `BOT_TOKEN`: Telegram bot token
   - `ADMIN_ID`: your numeric Telegram user ID
   - `WEBAPP_URL`: HTTPS URL where `webapp/index.html` is hosted (optional)
4. Start: `python bot.py`

Never commit bot tokens or other secrets.
