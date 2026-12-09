/* Nindō · Naruto GDR - avvio (fantasymedievaleprove.forumfree.it). Codice di Skylark.
   Si carica per primo dal riquadro "in cima": tema (Giorno, la carta; Notte, l'inchiostro)
   e cancello chiuso: chi non ha un account vede solo il portone del villaggio. */
(function () {
  var H = document.documentElement, t = null;
  try { t = localStorage.getItem("nd:tema"); } catch (e) {}
  H.classList.add("nd-on", t === "notte" ? "nd-notte" : "nd-giorno");
  var b = document.body;
  if (!b || !/(^|\s)guest(\s|$)/.test(b.className)) return;
  if (/[?&]act=(Login|Reg|Lost_?Pass|Activate|Privacy|Validate)/i.test(location.search)) return;
  H.classList.add("nd-locked");
  var night = t === "notte";
  var css = document.createElement("style");
  css.textContent =
    "html.nd-locked body>*:not(#nd-gate){display:none!important}" +
    "html.nd-locked body{overflow:hidden!important;padding:0!important;margin:0!important;background:" + (night ? "#0d0d10" : "#e6e3dc") + "!important}" +
    "#nd-gate{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;overflow:hidden;font-family:'Zen Kaku Gothic New',sans-serif;" +
    "background:repeating-conic-gradient(from 0deg at 50% 50%," + (night ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.05)") + " 0 .7deg,transparent .7deg 5deg)," + (night ? "#0d0d10" : "#e6e3dc") + "}" +
    "#nd-gate .ng-k{position:absolute;font:400 min(70vw,640px)/1 'Yuji Syuku',serif;color:#ff6b1a;opacity:.1;pointer-events:none}" +
    "#nd-gate .ng-c{position:relative;width:min(440px,88vw);padding:36px 34px 30px;background:#121215;color:#f0eee9;text-align:center;" +
    "clip-path:polygon(14px 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%,0 14px);animation:ngin .7s cubic-bezier(.2,.8,.2,1)}" +
    "#nd-gate small{display:block;font:700 10.5px/1.3 'Space Mono',monospace;letter-spacing:.22em;text-transform:uppercase;color:#ff9a4f}" +
    "#nd-gate h1{margin:10px 0 2px;font:400 54px/1 'Dela Gothic One',sans-serif;letter-spacing:.06em;transform:skewX(-7deg);text-shadow:4px 4px 0 #ff6b1a}" +
    "#nd-gate p{margin:16px 0 22px;font-size:15px;line-height:1.6;color:#c9c6bf}" +
    "#nd-gate .ng-b{display:flex;gap:8px;justify-content:center}" +
    "#nd-gate a{display:inline-flex;align-items:center;justify-content:center;min-width:130px;height:42px;font:700 12px/1 'Space Mono',monospace;letter-spacing:.12em;text-transform:uppercase;text-decoration:none;color:#f0eee9;background:#26262d}" +
    "#nd-gate a.on,#nd-gate a:hover{background:#ff6b1a;color:#fff}" +
    "@keyframes ngin{from{opacity:0;transform:translateY(24px)}}@media (prefers-reduced-motion:reduce){#nd-gate .ng-c{animation:none}}";
  document.head.appendChild(css);
  var g = document.createElement("div");
  g.id = "nd-gate";
  g.innerHTML = '<span class="ng-k" aria-hidden="true">忍</span><div class="ng-c"><small>Naruto GDR · cancello del villaggio</small><h1>NINDŌ</h1>' +
    "<p>Il portone è sbarrato e le sentinelle non fanno passare nessuno.<br>Per entrare serve un account ForumFree.</p>" +
    '<div class="ng-b"><a class="on" href="/?act=Login">Accedi</a><a href="https://accounts.forumfree.it/?act=Reg&amp;cid=1089908">Registrati</a></div></div>';
  b.appendChild(g);
})();
