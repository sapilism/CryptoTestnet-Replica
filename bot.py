import asyncio
import os
import sqlite3
import time
from decimal import Decimal, InvalidOperation

from aiogram import Bot, Dispatcher, F
from aiogram.filters import Command, CommandStart
from aiogram.types import Message, InlineKeyboardMarkup, InlineKeyboardButton, WebAppInfo, CallbackQuery

TOKEN = os.getenv("BOT_TOKEN", "")
ADMIN_ID = int(os.getenv("ADMIN_ID", "0"))
WEBAPP_URL = os.getenv("WEBAPP_URL", "")
DB_PATH = os.getenv("DB_PATH", "demo_wallets.sqlite3")
ASSETS = ("USDT", "TON", "BTC", "DOGE", "LTC", "ETH", "BNB", "TRX", "USDC")

if not TOKEN:
    raise RuntimeError("Set BOT_TOKEN in the hosting environment.")
if ADMIN_ID <= 0:
    raise RuntimeError("Set ADMIN_ID to your own numeric Telegram ID.")

db = sqlite3.connect(DB_PATH)
db.execute("""CREATE TABLE IF NOT EXISTS balances (
    user_id INTEGER NOT NULL, asset TEXT NOT NULL, amount TEXT NOT NULL DEFAULT '0',
    PRIMARY KEY (user_id, asset)
)""")
db.execute("""CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL,
    action TEXT NOT NULL, created_at INTEGER NOT NULL
)""")
db.commit()

bot = Bot(TOKEN)
dp = Dispatcher()

def balance(uid: int, asset: str) -> Decimal:
    row = db.execute("SELECT amount FROM balances WHERE user_id=? AND asset=?", (uid, asset)).fetchone()
    return Decimal(row[0]) if row else Decimal("0")

def change(uid: int, asset: str, amount: Decimal, action: str):
    current = balance(uid, asset)
    updated = current + amount
    db.execute("INSERT OR REPLACE INTO balances(user_id,asset,amount) VALUES(?,?,?)",
               (uid, asset, str(updated)))
    db.execute("INSERT INTO history(user_id,action,created_at) VALUES(?,?,?)",
               (uid, action, int(time.time())))
    db.commit()

def menu():
    rows = [
        [InlineKeyboardButton(text="💼 Wallet", callback_data="wallet"),
         InlineKeyboardButton(text="📊 Market", callback_data="market")],
        [InlineKeyboardButton(text="🔁 Exchange", callback_data="exchange"),
         InlineKeyboardButton(text="🧾 Checks", callback_data="checks")],
        [InlineKeyboardButton(text="📨 Invoices", callback_data="invoices"),
         InlineKeyboardButton(text="🔔 Subscriptions", callback_data="subscriptions")],
        [InlineKeyboardButton(text="📜 History", callback_data="history"),
         InlineKeyboardButton(text="⚙️ Settings", callback_data="settings")],
    ]
    if WEBAPP_URL.startswith("https://"):
        rows.insert(0, [InlineKeyboardButton(text="Open Mini App", web_app=WebAppInfo(url=WEBAPP_URL))])
    return InlineKeyboardMarkup(inline_keyboard=rows)

@dp.message(CommandStart())
async def start(message: Message):
    await message.answer(
        "🧪 <b>Crypto Testnet Demo</b>\n\nA fictional test wallet for learning. "
        "No real crypto, wallet connections, deposits or withdrawals.",
        reply_markup=menu(), parse_mode="HTML"
    )

@dp.message(Command("menu"))
async def show_menu(message: Message):
    await message.answer("Main menu", reply_markup=menu())

@dp.message(Command("give"))
async def give(message: Message):
    if message.from_user.id != ADMIN_ID:
        await message.answer("⛔ This admin command is unavailable.")
        return
    parts = (message.text or "").split()
    if len(parts) not in (2, 3):
        await message.answer("Usage: /give 10000 [USDT]")
        return
    asset = parts[2].upper() if len(parts) == 3 else "USDT"
    if asset not in ASSETS:
        await message.answer("Unknown demo asset.")
        return
    try:
        amount = Decimal(parts[1])
        if not amount.is_finite() or amount <= 0 or amount > Decimal("1000000000"):
            raise InvalidOperation
    except (InvalidOperation, ValueError):
        await message.answer("Enter a positive demo amount.")
        return
    change(ADMIN_ID, asset, amount, f"Admin demo credit: +{amount} {asset}")
    await message.answer(f"✅ Added {amount} fictional {asset} to your demo balance.")

@dp.callback_query(F.data == "wallet")
async def wallet(call: CallbackQuery):
    rows = [f"{a}: <code>{balance(call.from_user.id, a):f}</code>" for a in ASSETS]
    await call.message.edit_text("💼 <b>Demo wallet</b>\n\n" + "\n".join(rows) +
                                 "\n\nAll balances are fictional.", reply_markup=menu(), parse_mode="HTML")
    await call.answer()

@dp.callback_query(F.data == "market")
async def market(call: CallbackQuery):
    await call.message.edit_text("📊 <b>Demo market</b>\n\nIndicative sample prices only; not live market data or trading.",
                                 reply_markup=menu(), parse_mode="HTML")
    await call.answer()

@dp.callback_query(F.data == "exchange")
async def exchange(call: CallbackQuery):
    await call.message.edit_text("🔁 <b>Demo exchange</b>\n\nExchange is a UI preview only in this starter build. No real assets are traded.",
                                 reply_markup=menu(), parse_mode="HTML")
    await call.answer()

@dp.callback_query(F.data.in_({"checks", "invoices", "subscriptions", "settings"}))
async def info_sections(call: CallbackQuery):
    labels = {"checks":"🧾 Demo checks", "invoices":"📨 Demo invoices",
              "subscriptions":"🔔 Demo subscriptions", "settings":"⚙️ Settings"}
    await call.message.edit_text(labels[call.data] + "\n\nThis section is a fictional interface preview.",
                                 reply_markup=menu())
    await call.answer()

@dp.callback_query(F.data == "history")
async def history(call: CallbackQuery):
    rows = db.execute("SELECT action FROM history WHERE user_id=? ORDER BY id DESC LIMIT 10",
                      (call.from_user.id,)).fetchall()
    body = "\n".join("• " + r[0] for r in rows) if rows else "No demo operations yet."
    await call.message.edit_text("📜 <b>Recent demo activity</b>\n\n" + body,
                                 reply_markup=menu(), parse_mode="HTML")
    await call.answer()

async def main():
    await dp.start_polling(bot)

if __name__ == "__main__":
    asyncio.run(main())
