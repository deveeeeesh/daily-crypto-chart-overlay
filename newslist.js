// LATEST CRYPTO NEWS card — rolling list of 5 headlines about ANY coin.
// Every HOLD seconds the top headline slides out, the rest move up and the next one comes in from the bottom
// (cycling through the ~20 newest). A brand-new headline drops in at the top with a red BREAKING flash.
// news.json lives on this repo's "news" branch, refreshed every 2 min by .github/workflows/news.yml; checked every 60 s.
// URL options: &newshold=9 (seconds per slide) · &demo=1 (sample headlines + a breaking one after 12 s)
(() => {
  "use strict";
  const q = new URLSearchParams(location.search);
  const SHOW = document.body.classList.contains("chat") ? 3 : 5, POOL = 20, POLL_MS = 60000, NEW_MIN = 30, BRK_MS = 4500, MOVE_MS = 900;
  const HOLD_MS = Math.max(4, Number(q.get("newshold")) || 9) * 1000;
  const SOURCES = location.hostname.endsWith("github.io")
    ? ["https://raw.githubusercontent.com/deveeeeesh/daily-crypto-chart-overlay/news/news.json",
       "https://raw.githubusercontent.com/deveeeeesh/daily-crypto-chart-overlay/main/news.json", "news.json"]
    : ["news.json"];

  const card = document.getElementById("news");
  card.innerHTML = `<div class="hd"><i></i><span class="ttl">LATEST CRYPTO NEWS</span><span class="lv"><i></i>LIVE</span></div>
    <div class="tb"><i></i></div><div class="items"></div>`;
  const st = document.createElement("style");
  st.textContent = `
    #news .hd { display: flex; align-items: center; gap: 7px; white-space: nowrap; font: 800 10px Inter, sans-serif; letter-spacing: 1.7px; color: #8B8D93; height: 22px; margin: 0; transition: color .4s; }
    #news .hd > i { width: 7px; height: 7px; border-radius: 50%; background: #F5B731; transition: background .4s; }
    #news .lv { margin-left: auto; display: flex; align-items: center; gap: 5px; color: #EF4444; letter-spacing: 1.6px; }
    #news .lv i { width: 6px; height: 6px; border-radius: 50%; background: #EF4444; animation: blink 1.4s ease-in-out infinite; }
    #news .tb { height: 2px; margin-top: 6px; background: rgba(255,255,255,.06); border-radius: 2px; overflow: hidden; }
    #news .tb i { display: block; height: 100%; width: 100%; background: #F5B731; opacity: .7; transform-origin: left; transform: scaleX(0); }
    #news .items { position: absolute; left: 16px; right: 16px; top: 46px; bottom: 6px; overflow: hidden; }
    #news .it { position: absolute; left: 0; right: 0; top: 0; padding: 8px 0 0; box-sizing: border-box; border-top: 1px solid rgba(255,255,255,.07);
                border-radius: 6px; transition: transform ${MOVE_MS}ms cubic-bezier(.22,1,.36,1), opacity ${MOVE_MS}ms ease, background .5s; }
    #news .it.brk { background: rgba(239,68,68,.16); }
    #news .tt { font: 600 13.5px/1.28 Inter, sans-serif; display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden; }
    #news .mt { font: 600 11.5px Inter, sans-serif; color: #8B8D93; margin-top: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    #news .new { font: 900 9.5px Inter, sans-serif; letter-spacing: 1.8px; padding: 2px 6px; border-radius: 4px; background: #EF4444; color: #fff; margin-right: 6px; vertical-align: 1px; }
    #news .cn { display: inline-block; font: 900 9.5px Inter, sans-serif; letter-spacing: 1.1px; padding: 1px 5px; border-radius: 4px; margin-right: 5px; color: #F5B731; border: 1.2px solid rgba(245,183,49,.6); }
    #news.flash { border-color: rgba(239,68,68,.85) !important; box-shadow: 0 0 22px rgba(239,68,68,.55); }
    #news.flash .hd { color: #ff6b6b; } #news.flash .hd > i { background: #EF4444; }`;
  document.head.appendChild(st);
  const box = card.querySelector(".items"), bar = card.querySelector(".tb i"), ttl = card.querySelector(".ttl");

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ageMin = (it) => (Date.now() - Date.parse(it.published)) / 60000;
  const ago = (it) => { const m = Math.max(0, Math.round(ageMin(it))); if (m < 2) return "just now"; if (m < 60) return m + "m ago";
    const h = Math.round(m / 60); return h < 48 ? h + "h ago" : Math.round(h / 24) + "d ago"; };
  const slot = () => Math.floor(box.clientHeight / SHOW);         // row height follows the card (slim.js may resize it)
  const inner = (it, brk) => `<div class="tt" style="-webkit-line-clamp:${slot() >= 86 ? 3 : 2}">${brk ? '<span class="new">BREAKING</span>' : ageMin(it) < NEW_MIN ? '<span class="new">NEW</span>' : ""}${esc(it.title)}</div>` +
    `<div class="mt">${(it.coins || []).map((c) => `<span class="cn">${esc(c)}</span>`).join("")}${ago(it)} · ${esc(it.source || "")}</div>`;

  let pool = [], seen = null, next = 0, rows = [], busy = false, timer = null;
  const queue = [];
  const place = (el, k, op = 1) => { el.style.transform = `translateY(${k * slot()}px)`; el.style.height = slot() + "px"; el.style.opacity = op; };
  const row = (it, k, op, brk = false) => {
    const el = document.createElement("div");
    el.className = "it" + (brk ? " brk" : ""); el.innerHTML = inner(it, brk); el._it = it;
    el.style.transition = "none"; place(el, k, op); box.appendChild(el); void el.offsetWidth; el.style.transition = "";
    return el;
  };
  const startBar = () => {
    bar.style.transition = "none"; bar.style.transform = "scaleX(0)"; void bar.offsetWidth;
    bar.style.transition = `transform ${HOLD_MS}ms linear`; bar.style.transform = "scaleX(1)";
  };
  const schedule = () => { clearTimeout(timer); startBar(); timer = setTimeout(step, HOLD_MS); };

  function fill() { // first paint: the 5 newest
    box.innerHTML = ""; rows = [];
    pool.slice(0, SHOW).forEach((it, k) => rows.push(row(it, k, 1)));
    next = Math.min(SHOW, pool.length) % Math.max(1, pool.length);
    schedule();
  }

  function roll() { // top slides out, others move up, next enters from the bottom
    if (pool.length <= SHOW) return;
    const inEl = row(pool[next], SHOW, 0); next = (next + 1) % pool.length;
    rows.push(inEl);
    rows.forEach((el, k) => place(el, k - 1, k === 0 ? 0 : 1));
    const out = rows.shift(); setTimeout(() => out.remove(), MOVE_MS + 50);
  }

  function breaking(it) { // new headline drops in at the top
    const el = row(it, -1, 0, true);
    rows.unshift(el);
    rows.forEach((r, k) => place(r, k, k >= SHOW ? 0 : 1));
    while (rows.length > SHOW) { const gone = rows.pop(); setTimeout(() => gone.remove(), MOVE_MS + 50); }
    card.classList.add("flash"); ttl.textContent = "BREAKING NEWS";
    setTimeout(() => { card.classList.remove("flash"); ttl.textContent = "LATEST CRYPTO NEWS"; el.classList.remove("brk"); el.innerHTML = inner(it, false); }, BRK_MS);
  }

  function step() {
    if (queue.length) breaking(queue.shift()); else roll();
    schedule();
  }

  function ingest(list) {
    if (!Array.isArray(list) || !list.length) return;
    const sorted = list.slice().sort((a, b) => Date.parse(b.published) - Date.parse(a.published)).slice(0, POOL);
    const first = !pool.length;
    if (seen) {
      const newest = pool.length ? Date.parse(pool[0].published) : 0;
      const fresh = sorted.filter((it) => !seen.has(it.id) && Date.parse(it.published) >= newest - 60000).reverse().slice(-3);
      for (const it of fresh) queue.push(it);
    }
    seen = new Set(sorted.map((it) => it.id));
    const cur = pool[next];
    pool = sorted;
    const at = cur ? pool.findIndex((it) => it.id === cur.id) : -1;
    next = at >= 0 ? at : Math.min(SHOW, pool.length) % pool.length;
    if (first) fill();
    else if (queue.length && !busy) { busy = true; setTimeout(() => { busy = false; if (queue.length) step(); }, 1200); } // show breaking news right away
  }

  async function poll() {
    for (const base of SOURCES) {
      try {
        const r = await fetch(base + "?t=" + Date.now(), { cache: "no-store" });
        if (!r.ok) throw new Error("HTTP " + r.status);
        ingest((await r.json()).items);
        return;
      } catch (e) { console.log("[newslist] " + base + " failed: " + e.message); }
    }
    if (!pool.length) box.innerHTML = `<div class="it" style="transform:none"><div class="tt">Live crypto news, every few minutes</div><div class="mt">Daily Crypto</div></div>`;
  }
  // refresh "12m ago" every minute
  setInterval(() => rows.forEach((el) => { if (!el.classList.contains("brk")) el.innerHTML = inner(el._it, false); }), 60000);
  window.__newsroll = { get pool() { return pool; }, get rows() { return rows.map((r) => r._it.title); }, queue, step };

  if (q.get("demo")) {
    const t = (m) => new Date(Date.now() - m * 60000).toISOString();
    const titles = ["Bitcoin ETF inflows top $1B for the third straight day", "ETH gas falls to 2024 lows as L2 activity jumps", "Solana ETF filings pile up as SOL volume jumps",
      "XRP rallies after court ruling on exchange sales", "Tether mints another $1B USDT on Tron", "Dogecoin whales add 300M DOGE in a week", "Binance lists a new BNB staking product", "Cardano upgrade vote passes"];
    const items = titles.map((x, i) => ({ id: "d" + i, title: x, source: "Demo", published: t(10 + i * 17), coins: [] }));
    document.fonts.ready.then(() => { ingest(items); setTimeout(() => ingest([{ id: "dn", title: "DEMO — a new headline arrives here with a red BREAKING flash", source: "Demo", published: t(0), coins: ["BTC"] }, ...items]), 12000); });
    return;
  }
  document.fonts.ready.then(() => { poll(); setInterval(poll, POLL_MS); });
})();
