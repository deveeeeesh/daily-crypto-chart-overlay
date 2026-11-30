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
- LATEST CRYPTO NEWS card (`newslist.js`): 5 headlines about any coin, rolling. Every 9 s (`&newshold=N`) the top one slides out, the rest move up and the next of the ~20 newest comes in from the bottom; a gold line shows the time to the next slide. A brand-new headline drops in at the top with a red BREAKING flash. The card checks for news every 60 s.
- News feed: `.github/workflows/news.yml` runs `scripts/fetch-news.mjs` every 2 min (Cointelegraph, CoinDesk, Decrypt, The Block, CryptoSlate) and pushes `news.json` to the **news** branch (so Pages is not rebuilt every 2 min). One run loops for ~5 h 45 min; an hourly schedule starts the next one.
- LIVE CHAT card (`chat.js`, only with `&ssn=SESSION_ID`): YouTube + Twitch + Kick chat from Social Stream Ninja (wss://io.socialstream.ninja, join channel 4). The right column then shows news (3 headlines) on top and chat under it. In Social Stream turn on "Enable remote API control of extension" and "Send chat messages to API server"; the session ID is the `?session=` value of its dock.html link. Keep it only in the OBS URL. `&chatdemo=1` shows sample chat.
- Chart labels (`labels.js`): faint "₿ BITCOIN" on the top TradingView pane and "Ξ ETHEREUM" on the bottom pane, left side, no fill. `&labels=0` off · `&split=Y` where the ETH pane starts (default 562 for the 1600×900 chart) · `&lblop=0.42` opacity
- IST clock, CRYPTO LIVE messages (`slides.js`), YouTube / Twitch / Kick chip (`handles.js`)

## URL options

`?slim=0` earlier layout (chart 1552×873 at 24,100 · webcam 296×222 at 1600,751 · 84 px bar) · `?slim=b` chart 1576×886 + webcam 272×204 at 1624,782 · `?preview=1` gray labelled holes · `?demo=1` sample numbers, no network · `?hold=8` handle chip seconds ·
`?vdo=ID&vdopw=PW&vdoroom=ROOM` VDO.Ninja face cam in the webcam slot (keep these only in the OBS URL, never commit them)
