// LIVE CHAT card (right column, under the news): YouTube + Twitch + Kick chat through Social Stream Ninja.
// Turned on only by the OBS URL:  &ssn=SESSION_ID   (the ?session= value from your Social Stream dock.html link)
//   Social Stream settings needed: "Enable remote API control of extension" + "Send chat messages to API server".
//   &chatdemo=1 shows sample messages (no network). &ssnws=wss://... overrides the server. &chatin=4 / &chatout=3 channels.
// Never commit the session ID: it lives only in the OBS URL.
(() => {
  "use strict";
  const q = new URLSearchParams(location.search);
  const session = q.get("ssn"), demo = q.get("chatdemo");
  if (!session && !demo) return;
  const MAX = 12; // messages kept in the DOM (only the newest that fit are visible)

  const card = document.getElementById("chat");
  const ICON = {
    youtube: '<svg width="15" height="15" viewBox="0 0 24 24"><rect x="1" y="4.5" width="22" height="15" rx="4.5" fill="#FF0033"/><path d="M10 8.6v6.8l5.8-3.4Z" fill="#fff"/></svg>',
    twitch: '<svg width="15" height="15" viewBox="0 0 24 24"><path d="M4.2 2 2.5 6.2v14.2h4.9V23h2.7l2.6-2.6h4l5.3-5.3V2Z" fill="#9146FF"/><path d="M5 3.8h15.6v10.4l-3.2 3.2h-4.9l-2.7 2.7v-2.7H5Z" fill="#fff"/></svg>',
    kick: '<svg width="15" height="15" viewBox="0 0 24 24"><rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="#53FC18"/><path d="M6.5 5.5h3.6v4h1.6V7.7h1.8V5.9h3.9v4.5h-1.8v1.8h-1.8v.6h1.8v1.8h1.8v4.5h-3.9v-1.8h-1.8v-1.8h-1.6v4H6.5Z" fill="#0b0b0b"/></svg>',
  };
  const COLOR = { youtube: "#ff5a6e", twitch: "#b18cff", kick: "#53FC18" };
  card.innerHTML = `<div class="hd"><i></i>LIVE CHAT<span class="ics">${ICON.youtube}${ICON.twitch}${ICON.kick}</span></div><div class="msgs"></div>`;
  const st = document.createElement("style");
  st.textContent = `
    #chat { display: none; position: absolute; border-radius: 14px; overflow: hidden; background: rgba(17,19,22,.88); border: 1px solid rgba(255,255,255,.07); }
    body.chat #chat { display: block; }
    #chat .hd { height: 34px; padding: 0 14px; display: flex; align-items: center; gap: 7px; white-space: nowrap; font: 800 10px Inter, sans-serif; letter-spacing: 1.7px; color: #8B8D93; }
    #chat .hd > i { width: 7px; height: 7px; border-radius: 50%; background: #22C55E; box-shadow: 0 0 6px #22C55E; }
    #chat .ics { margin-left: auto; display: flex; gap: 5px; } #chat .ics svg { width: 13px; height: 13px; }
    #chat .msgs { position: absolute; left: 14px; right: 12px; top: 34px; bottom: 8px; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; -webkit-mask-image: linear-gradient(transparent, #000 16px); mask-image: linear-gradient(transparent, #000 16px); }
    #chat .m { display: flex; gap: 7px; align-items: flex-start; padding: 4px 0; font: 500 13.5px/1.3 Inter, sans-serif; color: #e9e9e6;
               word-break: break-word; animation: chatin .45s cubic-bezier(.22,1,.36,1); }
    #chat .m svg { flex-shrink: 0; margin-top: 1px; }
    #chat .m b { font-weight: 800; }
    #chat .m img { height: 17px; vertical-align: -3px; }
    #chat .empty { font: 600 12.5px/1.4 Inter, sans-serif; color: #8B8D93; padding: 6px 0; }
    @keyframes chatin { from { transform: translateY(14px); opacity: 0; } }`;
  document.head.appendChild(st);
  const box = card.querySelector(".msgs");
  box.innerHTML = `<div class="empty">Say hi in chat 👋 — YouTube, Twitch &amp; Kick messages show here</div>`;

  // chat text may contain HTML (emotes); keep text + emote <img> only, nothing else
  const clean = (html) => {
    const doc = new DOMParser().parseFromString(`<div>${html || ""}</div>`, "text/html");
    const out = document.createElement("span");
    const walk = (n) => n.childNodes.forEach((c) => {
      if (c.nodeType === 3) out.appendChild(document.createTextNode(c.textContent));
      else if (c.nodeName === "IMG" && /^https:\/\//.test(c.getAttribute("src") || "")) { const i = document.createElement("img"); i.src = c.getAttribute("src"); i.alt = c.getAttribute("alt") || ""; out.appendChild(i); }
      else if (c.nodeType === 1) walk(c);
    });
    walk(doc.body.firstChild);
    return out;
  };

  function add(d) {
    if (!d || !d.chatname || d.event || (!d.chatmessage && !d.contentimg)) return; // plain chat only
    const type = String(d.type || "").toLowerCase();
    const m = document.createElement("div"); m.className = "m";
    m.innerHTML = ICON[type] || '<svg width="15" height="15" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#8B8D93"/></svg>';
    const t = document.createElement("div");
    const n = document.createElement("b"); n.textContent = String(d.chatname).slice(0, 28); n.style.color = COLOR[type] || "#F5B731";
    t.appendChild(n); t.appendChild(document.createTextNode(" "));
    t.appendChild(d.textonly ? document.createTextNode(String(d.chatmessage).slice(0, 200)) : clean(String(d.chatmessage).slice(0, 600)));
    m.appendChild(t);
    box.querySelector(".empty")?.remove();
    box.appendChild(m);
    while (box.children.length > MAX) box.firstChild.remove();
  }
  window.__chat = { add };

  if (demo) {
    const S = [["youtube", "Rahul_trades", "BTC 58k support hold karega?"], ["twitch", "cryptokid", "ETH looking weak on 4h"], ["kick", "degen_raj", "bhai entry kab le?"],
               ["youtube", "Priya S", "Good morning from Pune 🙏"], ["twitch", "satoshi_fan", "57.8k pe bounce aaya"], ["youtube", "Amit Verma", "Delta pe kaunsa leverage?"]];
    let i = 0; const tick = () => { const [type, chatname, chatmessage] = S[i++ % S.length]; add({ type, chatname, chatmessage, textonly: true }); };
    tick(); tick(); setInterval(tick, 3500);
    return;
  }

  const URL_WS = q.get("ssnws") || "wss://io.socialstream.ninja";
  const IN = Number(q.get("chatin")) || 4, OUT = Number(q.get("chatout")) || 3;
  let ws, wait = 2000;
  function connect() {
    try { ws = new WebSocket(URL_WS); } catch (e) { return retry(); }
    ws.onopen = () => { wait = 2000; ws.send(JSON.stringify({ join: session, in: IN, out: OUT })); console.log("[chat] connected"); };
    ws.onmessage = (ev) => {
      let d; try { d = JSON.parse(ev.data); } catch (e) { return; }
      add(d && d.overlayNinja ? d.overlayNinja : d);
    };
    ws.onclose = retry; ws.onerror = () => { try { ws.close(); } catch (e) {} };
  }
  function retry() { if (ws) ws.onclose = null; setTimeout(connect, wait); wait = Math.min(30000, wait * 2); }
  connect();
})();
