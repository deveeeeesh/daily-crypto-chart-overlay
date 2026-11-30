// Chart labels, watermark style "D": "₿ BITCOIN · BTC / USDT" on the top TradingView pane and
// "Ξ ETHEREUM · ETH / USDT" on the bottom pane, at the left under TradingView's symbol line. No fill, 42 % see-through.
// URL options: &labels=0 off · &split=Y  y (px, 1080p canvas) where the ETH pane starts (default: 51.3 % down the chart)
//              &lblop=0.42 opacity · &btcy=Y / &ethy=Y to place a label exactly
(() => {
  const q = new URLSearchParams(location.search);
  if (q.get("labels") === "0") return;
  const css = document.createElement("style");
  css.textContent = `
    .clbl { position: absolute; display: flex; align-items: center; gap: 10px; white-space: nowrap; pointer-events: none; z-index: 1; }
    .clbl .m { width: 28px; height: 28px; border-radius: 50%; border: 2px solid var(--c); display: flex; align-items: center; justify-content: center;
               font: 900 15px Inter, sans-serif; color: var(--c); box-sizing: border-box; }
    .clbl b { font: 400 26px Anton, sans-serif; letter-spacing: 1.6px; color: #F4F4F2; line-height: 1; }
    .clbl span { font: 800 12px Inter, sans-serif; letter-spacing: 1.8px; color: var(--c); }
    .clbl.btc { --c: #F7931A; } .clbl.eth { --c: #8C9EFF; }`;
  document.head.appendChild(css);
  const op = Math.min(1, Math.max(0.1, parseFloat(q.get("lblop")) || 0.42));
  const make = (cls, glyph, name, pair) => {
    const el = document.createElement("div");
    el.className = "clbl " + cls; el.style.opacity = op;
    el.innerHTML = `<div class="m">${glyph}</div><b>${name}</b><span>${pair}</span>`;
    document.body.appendChild(el);
    return el;
  };
  const btc = make("btc", "₿", "BITCOIN", "BTC / USDT"), eth = make("eth", "Ξ", "ETHEREUM", "ETH / USDT");
  // follow the chart slot (slim.js may move it after load)
  const place = () => {
    const h = getComputedStyle(document.querySelector(".hole"));
    const x = parseFloat(h.left), y = parseFloat(h.top), ht = parseFloat(h.height);
    const split = parseFloat(q.get("split")) || Math.round(y + ht * 0.513);
    btc.style.left = eth.style.left = (x + 20) + "px";
    btc.style.top = (parseFloat(q.get("btcy")) || y + 72) + "px";
    eth.style.top = (parseFloat(q.get("ethy")) || split + 32) + "px";
  };
  place();
  window.addEventListener("load", place);
  setTimeout(place, 800);
})();
