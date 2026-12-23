const ASSETS = ["USDT","TON","BTC","DOGE","LTC","ETH","BNB","TRX","USDC"];\nconst USERS = new Map();
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const key = id => "user:" + id;
async function getUser(env,id) {
  const raw = await env.BOT_DATA.get(key(id));
  if (raw) return JSON.parse(raw);
  return { balances:Object.fromEntries(ASSETS.map(a=>[a,"0"])), history:[] };
}
async function saveUser(env,id,u) { await env.BOT_DATA.put(key(id),JSON.stringify(u)); }
async function api(env,method,payload) {
  const r = await fetch("https://api.telegram.org/bot"+env.BOT_TOKEN+"/"+method,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});
  return r.json();
}
async function send(env,chat_id,text,keyboard) {
  return api(env,"sendMessage",{chat_id,text,parse_mode:"HTML",reply_markup:keyboard});
}
const menu = (env) => ({inline_keyboard:[
 [{text:"💼 Wallet",callback_data:"wallet"},{text:"📊 Market",callback_data:"market"}],
 [{text:"🔁 Exchange",callback_data:"exchange"},{text:"🧾 Checks",callback_data:"checks"}],
 [{text:"📨 Invoices",callback_data:"invoices"},{text:"🔔 Subscriptions",callback_data:"subscriptions"}],
 [{text:"📜 History",callback_data:"history"},{text:"⚙️ Settings",callback_data:"settings"}],
 [{text:"🌐 Open Mini App",web_app:{url:env.APP_URL}}]
]});
function fmt(u){return ASSETS.map(a=>"• <b>"+a+"</b>: <code>"+esc(u.balances[a]||"0")+"</code>").join("\n");}
async function handleMessage(env,m) {
 const id=m.from.id, chat=m.chat.id, t=(m.text||"").trim();
 if (t==="/start" || t==="/menu") return send(env,chat,"🧪 <b>Crypto Testnet Demo</b>\n\nТестовый кошелёк с вымышленными балансами. Реальных денег, переводов и подключения кошельков нет.",menu(env));
 if (t.startsWith("/give")) {
   if (String(id)!==String(env.ADMIN_ID)) return send(env,chat,"⛔ Эта команда недоступна.");
   const p=t.split(/\s+/), amount=Number(p[1]), asset=(p[2]||"USDT").toUpperCase();
   if (!Number.isFinite(amount)||amount<=0||amount>1e9||!ASSETS.includes(asset)) return send(env,chat,"Формат: <code>/give 10000 USDT</code>");
   const u=await getUser(env,id); u.balances[asset]=String(Number(u.balances[asset]||0)+amount);
   u.history.unshift("+"+amount+" "+asset+" — админское начисление"); u.history=u.history.slice(0,20); await saveUser(env,id,u);
   return send(env,chat,"✅ Начислено <b>"+amount+" "+asset+"</b> тестовых единиц.");
 }
 return send(env,chat,"Открой меню командой /menu.",menu(env));
}
async function handleCallback(env,q) {
 const id=q.from.id, chat=q.message.chat.id, data=q.data;
 let text="Раздел находится в демонстрационном режиме. Реальные операции не выполняются.";
 if(data==="wallet"){const u=await getUser(env,id);text="💼 <b>Тестовый кошелёк</b>\n\n"+fmt(u)+"\n\n<i>Все балансы вымышленные.</i>";}
 if(data==="history"){const u=await getUser(env,id);text="📜 <b>История</b>\n\n"+(u.history.length?u.history.map(esc).join("\n"):"Операций пока нет.");}
 if(data==="market") text="📊 <b>Market</b>\n\nДемонстрационные котировки будут добавлены отдельно. Это не реальные рыночные данные.";
 if(data==="exchange") text="🔁 <b>Exchange</b>\n\nОбмен доступен только как демонстрация. Реальные активы не торгуются.";
 if(data==="checks") text="🧾 <b>Checks</b>\n\nДемо-раздел тестовых чеков.";
 if(data==="invoices") text="📨 <b>Invoices</b>\n\nДемо-раздел тестовых счетов.";
 if(data==="subscriptions") text="🔔 <b>Subscriptions</b>\n\nДемо-раздел подписок.";
 if(data==="settings") text="⚙️ <b>Settings</b>\n\nНастройки демонстрационного бота.";
 await api(env,"answerCallbackQuery",{callback_query_id:q.id});
 return api(env,"editMessageText",{chat_id:chat,message_id:q.message.message_id,text,parse_mode:"HTML",reply_markup:menu(env)});
}
const APP = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Crypto Testnet Demo</title><script src="https://telegram.org/js/telegram-web-app.js"></script><style>
:root{color-scheme:dark;--bg:#0e1220;--card:#1a2032;--line:#2b3450;--accent:#8d78ff}*{box-sizing:border-box}body{margin:0;padding:20px;background:radial-gradient(ellipse at top,#25204a,#0e1220 55%);color:#f6f5ff;font:15px system-ui}header{display:flex;justify-content:space-between;align-items:center;margin:10px 0 22px}.eyebrow{font-size:11px;letter-spacing:1.6px;color:#b9afff}h1{font-size:24px;margin:4px 0}.pill{border:1px solid #554b88;border-radius:20px;padding:7px 10px;color:#d4ccff;font-size:11px}.card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:18px;margin:12px 0}.muted{color:#9ba6c1;font-size:12px}.total{font-size:29px;font-weight:750;margin:8px 0}.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.tile{background:#211e3b;border:1px solid #403765;border-radius:15px;padding:16px 12px;color:#f5f2ff;text-align:left;font-weight:650}.tile span{display:block;font-size:20px;margin-bottom:8px}.asset{display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--line)}.note{font-size:11px;color:#b8b0df;line-height:1.5}button{font:inherit}</style></head><body>
<header><div><div class="eyebrow">EDUCATIONAL SANDBOX</div><h1>Crypto Testnet</h1></div><div class="pill">● DEMO MODE</div></header>
<section class="card"><div class="muted">YOUR TEST WALLET</div><div class="total">Demo account</div><div class="muted">Баланс отображается в Telegram-боте</div></section>
<div class="grid"><button class="tile" onclick="show('Wallet')"><span>💼</span>Wallet</button><button class="tile" onclick="show('Market')"><span>📊</span>Market</button><button class="tile" onclick="show('Exchange')"><span>🔁</span>Exchange</button><button class="tile" onclick="show('Checks')"><span>🧾</span>Checks</button><button class="tile" onclick="show('Invoices')"><span>📨</span>Invoices</button><button class="tile" onclick="show('Subscriptions')"><span>🔔</span>Subscriptions</button><button class="tile" onclick="show('History')"><span>📜</span>History</button><button class="tile" onclick="show('Settings')"><span>⚙️</span>Settings</button></div>
<section class="card"><h3 id="heading">Wallet</h3><div id="body"></div></section><p class="note">Только учебная симуляция. Нет реальных криптовалют, переводов, торговли, депозитов или вывода средств.</p>
<script>const tg=window.Telegram?.WebApp;tg?.ready();tg?.expand();const assets=["USDT","TON","BTC","DOGE","LTC","ETH","BNB","TRX","USDC"];function show(n){document.getElementById("heading").textContent=n;document.getElementById("body").innerHTML=n==="Wallet"?assets.map(a=>'<div class="asset"><b>'+a+'</b><span>0.000000</span></div>').join(""):'<p class="muted">'+n+' — демонстрационный раздел. Открой Telegram-бота для просмотра тестовых функций.</p>'}show("Wallet");</script></body></html>`;
export default {
 async fetch(request,env) {
  const url=new URL(request.url);
  if(request.method==="GET" && url.pathname==="/") return new Response("Crypto Testnet Demo is running.",{headers:{"content-type":"text/plain; charset=utf-8"}});
  if(request.method==="GET" && url.pathname==="/app") return new Response(APP,{headers:{"content-type":"text/html; charset=utf-8"}});
  if(request.method==="POST" && url.pathname==="/telegram/"+env.WEBHOOK_SECRET) {
   const update=await request.json();
   if(update.message) await handleMessage(env,update.message);
   if(update.callback_query) await handleCallback(env,update.callback_query);
   return new Response("ok");
  }
  return new Response("Not found",{status:404});
 }
};
