// Fetches the latest ALL-crypto headlines (every coin, not only BTC/ETH) from public RSS feeds into news.json.
// Run by .github/workflows/news.yml. No dependencies, Node 18+. Only headline, source, link, time and coin tags are kept.
//   node scripts/fetch-news.mjs          one fetch into ./news.json
//   NEWS_DIR=dir node scripts/fetch-news.mjs --loop
//        fetch into dir/news.json, commit + push from dir (a git worktree of the "news" branch) when it changed,
//        wait EVERY_S seconds (default 120), repeat for ~5 h 45 min. Keeping news on its own branch means the
//        frequent updates don't rebuild GitHub Pages; the overlay reads it from raw.githubusercontent.com.
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const DIR = process.env.NEWS_DIR ? resolve(process.env.NEWS_DIR) : null;
const OUT = DIR ? pathToFileURL(resolve(DIR, "news.json")) : new URL("../news.json", import.meta.url);
const EVERY_S = Math.max(60, Number(process.env.EVERY_S) || 120);
const FEEDS = [
  { source: "Cointelegraph", url: "https://cointelegraph.com/rss" },
  { source: "CoinDesk", url: "https://www.coindesk.com/arc/outboundfeeds/rss/" },
  { source: "Decrypt", url: "https://decrypt.co/feed" },
  { source: "The Block", url: "https://www.theblock.co/rss.xml" },
  { source: "CryptoSlate", url: "https://cryptoslate.com/feed/" },
];
const MAX_ITEMS = 40, MAX_AGE_H = 24, MIN_ITEMS = 10;
// coin tags shown as small chips next to a headline (first 2 that match)
const COINS = [
  ["BTC", /\b(bitcoin|btc|satoshi|saylor|microstrategy)\b/i], ["ETH", /\b(ethereum|ether|eth|vitalik)\b/i],
  ["SOL", /\b(solana|sol)\b/i], ["XRP", /\b(xrp|ripple)\b/i], ["BNB", /\b(bnb|binance coin)\b/i],
  ["DOGE", /\b(dogecoin|doge)\b/i], ["ADA", /\b(cardano|ada)\b/i], ["TON", /\b(toncoin|ton)\b/i],
  ["TRX", /\b(tron|trx)\b/i], ["AVAX", /\b(avalanche|avax)\b/i], ["LINK", /\b(chainlink)\b/i],
  ["DOT", /\b(polkadot)\b/i], ["SHIB", /\b(shiba inu|shib)\b/i], ["LTC", /\b(litecoin|ltc)\b/i],
  ["SUI", /\bsui\b/i], ["PEPE", /\bpepe\b/i], ["USDT", /\b(tether|usdt)\b/i], ["USDC", /\b(usdc|circle)\b/i],
  ["HYPE", /\b(hyperliquid)\b/i], ["XLM", /\b(stellar|xlm)\b/i],
];

const decode = (s) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]+>/g, "")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
  .replace(/\s+/g, " ").trim();
const tag = (b, name) => { const m = b.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i")); return m ? decode(m[1]) : ""; };
const norm = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

async function readFeed({ source, url }) {
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { "user-agent": "Mozilla/5.0 (daily-crypto-chart-overlay)" } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const xml = await r.text(), items = [];
    for (const m of xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)) {
      const b = m[0], title = tag(b, "title"), published = Date.parse(tag(b, "pubDate") || tag(b, "dc:date"));
      if (!title || !isFinite(published) || published > Date.now() + 3600e3) continue;
      const coins = COINS.filter(([, re]) => re.test(title)).slice(0, 2).map(([c]) => c);
      items.push({ title, source, link: tag(b, "link"), published: new Date(published).toISOString(), coins });
    }
    console.log(`${source.padEnd(14)} ${items.length} headlines`);
    return items;
  } catch (e) { console.log(`${source.padEnd(14)} FAILED ${e.message}`); return null; }
  finally { clearTimeout(timer); }
}

async function once() {
  const results = await Promise.all(FEEDS.map(readFeed));
  let previous = { items: [] };
  try { previous = JSON.parse(await readFile(OUT, "utf8")); } catch {}
  const fresh = results.filter(Boolean).flat();
  if (!fresh.length) { console.log("No feed answered; news.json kept"); return false; }
  const byKey = new Map();
  for (const it of [...fresh, ...(previous.items || [])]) {
    const key = norm(it.title);
    if (key && !byKey.has(key)) byKey.set(key, { ...it, id: createHash("sha1").update(key).digest("hex").slice(0, 12) });
  }
  const now = Date.now();
  const sorted = [...byKey.values()].sort((a, b) => Date.parse(b.published) - Date.parse(a.published));
  const recent = sorted.filter((it) => now - Date.parse(it.published) <= MAX_AGE_H * 3600e3);
  const items = (recent.length >= MIN_ITEMS ? recent : sorted.slice(0, MIN_ITEMS)).slice(0, MAX_ITEMS)
    .map(({ id, title, source, link, published, coins }) => ({ id, title, source, link, published, coins }));
  if (JSON.stringify(items.map((i) => i.id)) === JSON.stringify((previous.items || []).map((i) => i.id))) {
    console.log(`No new headlines (${items.length} kept)`); return false;
  }
  await writeFile(OUT, JSON.stringify({ updated: new Date(now).toISOString(), items }, null, 1) + "\n");
  console.log(`Wrote ${items.length} headlines; newest: "${items[0].title}" (${items[0].source})`);
  return true;
}

if (!process.argv.includes("--loop")) {
  await once();
} else {
  // GitHub's own cron is often hours late, so one run keeps fetching every EVERY_S seconds for ~5 h 45 min
  const sh = (c) => execSync(c, { stdio: "inherit", cwd: DIR || undefined });
  const end = Date.now() + (345 * 60 * 1000);
  while (Date.now() < end) {
    try {
      if (await once()) {
        sh('git add news.json && git commit -q -m "news: update headlines"');
        sh("git push -q origin HEAD:news");
      }
    } catch (e) { console.log("round failed: " + e.message); }
    await new Promise((r) => setTimeout(r, EVERY_S * 1000));
  }
}
