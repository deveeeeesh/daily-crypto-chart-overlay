// LATEST CRYPTO NEWS card: the 4 newest headlines about ANY coin, refreshed every 2 min; a headline that is new
// since the last check flashes. news.json is written by this repo's own workflow (scripts/fetch-news.mjs).
(() => {
  "use strict";
  const q = new URLSearchParams(location.search);
  const N = 4, POLL_MS = 120000, NEW_MIN = 30;
  const SOURCES = location.hostname.endsWith("github.io")
    ? ["https://raw.githubusercontent.com/deveeeeesh/daily-crypto-chart-overlay/main/news.json", "news.json"]
    : ["news.json"];
  const box = document.querySelector("#news .items");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ageMin = (it) => (Date.now() - Date.parse(it.published)) / 60000;
  const ago = (it) => { const m = Math.max(0, Math.round(ageMin(it))); if (m < 2) return "just now"; if (m < 60) return m + "m ago";
    const h = Math.round(m / 60); return h < 48 ? h + "h ago" : Math.round(h / 24) + "d ago"; };
  let items = [], seen = null;

  function render(fresh = new Set()) {
    if (!items.length) { box.innerHTML = `<div class="it"><div class="tt">Live Bitcoin &amp; Ethereum news, every few minutes</div><div class="mt">Daily Crypto</div></div>`; return; }
    box.innerHTML = items.slice(0, N).map((it) =>
      `<div class="it${fresh.has(it.id) ? " flash" : ""}"><div class="tt">${ageMin(it) < NEW_MIN ? '<span class="new">NEW</span>' : ""}${esc(it.title)}</div>` +
      `<div class="mt">${(it.coins || []).map((c) => `<span class="cn">${esc(c)}</span>`).join("")}${ago(it)} · ${esc(it.source || "")}</div></div>`).join("");
  }

  function ingest(list) {
    if (!Array.isArray(list) || !list.length) return;
    items = list.slice().sort((a, b) => Date.parse(b.published) - Date.parse(a.published));
    const fresh = new Set(seen ? items.slice(0, N).filter((it) => !seen.has(it.id)).map((it) => it.id) : []);
    seen = new Set(items.map((it) => it.id));
    render(fresh);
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
    render();
  }

  if (q.get("demo")) {
    const t = (m) => new Date(Date.now() - m * 60000).toISOString();
    ingest([{ id: "a", title: "Bitcoin ETF inflows top $1B for the third straight day", source: "Cointelegraph", published: t(12) },
            { id: "b", title: "ETH gas falls to 2024 lows as L2 activity jumps", source: "The Block", published: t(48) },
            { id: "c", title: "Asian markets open higher as BTC holds above $97K", source: "Decrypt", published: t(70) },
            { id: "d", title: "Solana ETF filings pile up as SOL volume hits a three-month high", source: "CoinDesk", published: t(95), coins: ["SOL"] }]);
    return;
  }
  document.fonts.ready.then(() => { render(); poll(); setInterval(poll, POLL_MS); setInterval(() => render(), 60000); });
})();
