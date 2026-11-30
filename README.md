# Daily Crypto — chart-first OBS overlay (layout 5)

A separate overlay from `daily-crypto-live-ticker`, which keeps running unchanged. This one gives the chart more room
and shows BTC/ETH as compact cards.

## OBS setup (1920×1080 canvas)

| Source (bottom to top) | Position (x, y) | Size |
|---|---|---|
| Display Capture / Window Capture (chart) | 24, 100 | 1552 × 873 |
| Webcam (crop to 4:3) | 1600, 751 | 296 × 222 |
| Browser Source `obs.html` (1920×1080, FPS 30) | 0, 0 | 1920 × 1080 |

The page has transparent holes at those two boxes, so the sources underneath show through.

## What is live

- BTC / ETH price and 24h change: `price.js` (Binance → Coinbase → CoinGecko, same as the live overlay)
- Latest 4 crypto headlines (all coins, with coin tags): `newslist.js` reads this repo's `news.json`, which
  `.github/workflows/news.yml` refreshes every 10 min from Cointelegraph, CoinDesk, Decrypt, The Block and CryptoSlate
  (one run loops for ~5 h 45 min; an hourly schedule starts the next one)
- IST clock, CRYPTO LIVE messages (`slides.js`), YouTube / Twitch / Kick chip (`handles.js`)

## URL options

`?preview=1` gray labelled holes · `?demo=1` sample numbers, no network · `?hold=8` handle chip seconds ·
`?vdo=ID&vdopw=PW&vdoroom=ROOM` VDO.Ninja face cam in the webcam slot (keep these only in the OBS URL, never commit them)
