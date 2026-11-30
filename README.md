# Daily Crypto — chart-first OBS overlay (layout 5)

A separate overlay from `daily-crypto-live-ticker`, which keeps running unchanged. This one gives the chart more room
and shows BTC/ETH as compact cards.

## OBS setup (1920×1080 canvas)

| Source (bottom to top) | Position (x, y) | Size |
|---|---|---|
| Display Capture / Window Capture (chart) | 24, 100 | 1600 × 900 |
| Webcam (crop to 4:3) | 1648, 814 | 248 × 186 |
| Browser Source `obs.html` (1920×1080, FPS 30) | 0, 0 | 1920 × 1080 |

The page has transparent holes at those two boxes, so the sources underneath show through.

## What is live

- BTC / ETH price and 24h change: `price.js` (Binance → Coinbase → CoinGecko, same as the live overlay)
- Latest 4 crypto headlines (all coins, with coin tags): `newslist.js` reads this repo's `news.json`, which
  `.github/workflows/news.yml` refreshes every 10 min from Cointelegraph, CoinDesk, Decrypt, The Block and CryptoSlate
  (one run loops for ~5 h 45 min; an hourly schedule starts the next one)
- Chart labels (`labels.js`): faint "₿ BITCOIN" on the top TradingView pane and "Ξ ETHEREUM" on the bottom pane, left side, no fill. `&labels=0` off · `&split=Y` where the ETH pane starts (default 562 for the 1600×900 chart) · `&lblop=0.42` opacity
- IST clock, CRYPTO LIVE messages (`slides.js`), YouTube / Twitch / Kick chip (`handles.js`)

## URL options

`?slim=0` earlier layout (chart 1552×873 at 24,100 · webcam 296×222 at 1600,751 · 84 px bar) · `?slim=b` chart 1576×886 + webcam 272×204 at 1624,782 · `?preview=1` gray labelled holes · `?demo=1` sample numbers, no network · `?hold=8` handle chip seconds ·
`?vdo=ID&vdopw=PW&vdoroom=ROOM` VDO.Ninja face cam in the webcam slot (keep these only in the OBS URL, never commit them)
