// Slim 56 px CRYPTO LIVE bar and a bigger chart (DEFAULT = layout A: chart 24,100 1600x900, webcam 1648,814 248x186).
// ?slim=b = chart 1576x886 + webcam 272x204 · ?slim=0 = the earlier layout (chart 1552x873, 84 px bar).
(() => {
  const v = new URLSearchParams(location.search).get("slim") || "a";
  if (v === "0") return;
  const L = v === "b"
    ? { chart: [24, 100, 1576, 886], rx: 1624, rw: 272, coinH: 88, camH: 204 }
    : { chart: [24, 100, 1600, 900], rx: 1648, rw: 248, coinH: 84, camH: 186 };
  const [cx, cy, cw, ch] = L.chart, bottom = cy + ch;
  const cam = [L.rx, bottom - L.camH, L.rw, L.camH];
  const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "slim.css"; document.head.appendChild(css);
  document.body.insertAdjacentHTML("beforeend", `<div id="slimbar"><div class="lab"><i></i>CRYPTO LIVE</div></div>`);
  const bar = document.getElementById("slimbar"), tick = document.getElementById("tick");
  document.body.insertBefore(bar, tick); // under the messages and the chip
  const put = (el, [x, y, w, h]) => Object.assign(el.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" });
  const holes = document.querySelectorAll(".hole");
  put(holes[0], L.chart); holes[0].querySelector("small").textContent = `${cx}, ${cy} · ${cw} × ${ch}`;
  put(holes[1], cam); holes[1].querySelector("small").textContent = `${cam[0]}, ${cam[1]} · ${cam[2]} × ${cam[3]}`;
  const fr = document.querySelectorAll(".frame");
  put(fr[0], [cx - 3, cy - 3, cw + 6, ch + 6]); put(fr[1], [cam[0] - 3, cam[1] - 3, cam[2] + 6, cam[3] + 6]);
  put(document.getElementById("cam"), cam);
  const g = 14;
  put(document.getElementById("BTC"), [L.rx, cy, L.rw, L.coinH]);
  put(document.getElementById("ETH"), [L.rx, cy + L.coinH + 12, L.rw, L.coinH]);
  const ny = cy + 2 * L.coinH + 24, room = cam[1] - g - ny;
  if (document.body.classList.contains("chat")) { // news (3 headlines) on top, live chat card under it
    const nh = Math.round(room * 0.6);
    put(document.getElementById("news"), [L.rx, ny, L.rw, nh]);
    put(document.getElementById("chat"), [L.rx, ny + nh + 12, L.rw, room - nh - 12]);
  } else put(document.getElementById("news"), [L.rx, ny, L.rw, room]);
  // background with the two holes (relative to #mid, which starts at y 92)
  const mid = document.getElementById("mid"); mid.style.height = (1024 - 92) + "px";
  const rr = (x, y, w, h, r = 18) => { y -= 92; return `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`; };
  mid.style.clipPath = `path(evenodd, "M0 0H1920V932H0Z ${rr(...L.chart)} ${rr(...cam)}")`;
})();
