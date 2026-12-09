/* =====================================================================
   NINDŌ · Naruto GDR · motore della skin
   fantasymedievaleprove.forumfree.it · anno 47 dell'Accordo dei Cinque Kage
   Scritto da zero per questo forum: cornice, rotolo, esploratore delle
   nazioni, Libro Bingo delle schede, chakra e stamina per giocata,
   tiri Forged in the Dark e borsa ninja. Codice di Skylark.
   ===================================================================== */
(function () {
  "use strict";
  var d = document, H = d.documentElement, W = window;
  if (W.ND && W.ND.ready) return;
  var ND = (W.ND = W.ND || {});
  ND.ready = true;
  var T = ND.T || {};
  /* le immagini stanno accanto a questo file, su GitHub */
  var SRC = (d.currentScript && d.currentScript.src) || "";
  var IMGB = SRC ? SRC.replace(/[^\/]*$/, "") + "img/" : "img/";

  /* ---------- attrezzi ---------- */
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function el(tag, cls, html) {
    var e = d.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[‘’`]/g, "'").replace(/\s+/g, " ").trim();
  }
  function param(name, url) {
    var m = String(url || location.search).match(new RegExp("[?&]" + name + "=(\\d+)"));
    return m ? m[1] : "";
  }
  function num(t) { var m = String(t || "").replace(/\./g, "").match(/-?\d+/); return m ? +m[0] : 0; }
  var store = {
    get: function (k, ttl) {
      try {
        var v = JSON.parse(localStorage.getItem("nd:" + k) || "null");
        if (!v) return null;
        if (ttl && Date.now() - v.t > ttl) return null;
        return v.v;
      } catch (e) { return null; }
    },
    set: function (k, v) { try { localStorage.setItem("nd:" + k, JSON.stringify({ t: Date.now(), v: v })); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem("nd:" + k); } catch (e) {} },
    wipe: function (pre) {
      try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("nd:" + pre) === 0) localStorage.removeItem(k); }); } catch (e) {}
    }
  };
  /* le pagine del forum sono in windows-1252 */
  function getDoc(url) {
    return fetch(url, { credentials: "same-origin" })
      .then(function (r) { return r.arrayBuffer(); })
      .then(function (b) { return new DOMParser().parseFromString(new TextDecoder("windows-1252").decode(b), "text/html"); });
  }
  /* dadi uguali per tutti: il seme e' il numero del messaggio */
  function seeded(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    var a = h >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function onScroll(fn) {
    var busy = false;
    W.addEventListener("scroll", function () {
      if (busy) return;
      busy = true;
      requestAnimationFrame(function () { busy = false; fn(); });
    }, { passive: true });
    fn();
  }
  function ready(fn) { if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", fn); else fn(); }

  /* ---------- configurazione ---------- */
  var S = {
    bollettino: "65116530", portale: "65116531", manuale: "65116532", alleanze: "65123681",
    registro: "65123682", approvate: "65123683", revisione: "65123684", prestavolti: "65123685",
    legami: "65123686", banco: "65123687", missioni: "65123688",
    flashback: "65123709", au: "65123710", archivio: "65123711", chiacchiere: "65123712", giochi: "65123713"
  };
  /* immagini: anime nel repository (img/), manga in bianco e nero dal vecchio forum Naruto (imgur) */
  var OLD = { stazione: "G78hohU", bosco: "X4uTHYq", porto: "9brBvpU", colline: "pZemVK8", lanterne: "IAYcLed", tempio: "b47d4ke", notte: "lMpu09J", risaie: "3K2tPdY", neve: "N55xryd", casa: "fJj87Mi" };
  function img(key) {
    if (/^https?:/.test(key)) return key;
    if (OLD[key]) return "https://i.imgur.com/" + OLD[key] + ".png";
    return IMGB + key + ".jpg";
  }
  /* ogni sezione: nome come va scritto, kanji, foto, riga breve */
  var SEC = {};
  [
    [S.bollettino, "Bollettino", "報", "bollettino", "Annunci, eventi, assenze"],
    [S.portale, "Portale d'ingresso", "門", "portale", "Presentati, chiedi, entra"],
    [S.manuale, "Manuale del Ninja", "巻", "manuale", "Il mondo, le regole, il sistema"],
    [S.alleanze, "Alleanze", "盟", "alleanze", "Forum amici e banner"],
    [S.registro, "Registro Ninja", "録", "registro", "Un nindō per ogni ninja"],
    [S.approvate, "Schede approvate", "印", "archivio", "Con il timbro dello staff"],
    [S.revisione, "Schede in revisione", "審", "stazione", "In attesa del timbro"],
    [S.prestavolti, "Prestavolti", "顔", "prestavolti", "Un volto per ogni ninja"],
    [S.legami, "Legami", "絆", "legami", "Squadre, maestri, rivali"],
    [S.banco, "Banco dei Ryō", "両", "banco", "Acquisti e inventario"],
    [S.missioni, "Ufficio Missioni", "任", "missioni", "Richieste e rapporti"],
    ["65123689", "Konohagakure", "木", "konoha", "Il Villaggio della Foglia"],
    ["65123690", "Campi d'addestramento", "修", "campi", "Tronchi, kunai e lividi"],
    ["65123691", "Foreste del Fuoco", "森", "bosco", "Fiumi, avamposti, confini"],
    ["65123692", "Sunagakure", "砂", "suna", "Il Villaggio della Sabbia"],
    ["65123693", "Il Mare di Dune", "漠", "dune", "Tempeste e carovane"],
    ["65123694", "Oasi e rovine", "跡", "oasi", "Pozzi e città morte"],
    ["65123695", "Kirigakure", "霧", "kiri", "Il Villaggio della Nebbia"],
    ["65123696", "L'Arcipelago", "島", "arcipelago", "Isole e scogliere"],
    ["65123697", "Porti nella nebbia", "港", "porto", "Moli e contrabbandieri"],
    ["65123698", "Kumogakure", "雲", "kumo", "Il Villaggio della Nuvola"],
    ["65123699", "Picchi e cascate", "峰", "colline", "Pareti a strapiombo"],
    ["65123700", "Valle del Tuono", "雷", "tuono", "Tempeste perenni"],
    ["65123701", "Iwagakure", "岩", "iwa", "Il Villaggio della Roccia"],
    ["65123702", "Gole e miniere", "坑", "gole", "Canyon e gallerie"],
    ["65123703", "Rovine di pietra", "墟", "rovine", "Fortezze dimenticate"],
    ["65123704", "Uzushiogakure", "渦", "uzu", "Il Villaggio dei Vortici"],
    ["65123705", "Il Mare dei Vortici", "潮", "mare", "Gorghi e relitti"],
    ["65123706", "Amegakure", "雨", "ame", "Il Villaggio della Pioggia"],
    ["65123707", "Takigakure", "滝", "taki", "Il Villaggio della Cascata"],
    ["65123708", "Strade e confini", "道", "risaie", "Paesi minori e covi"],
    [S.flashback, "Flashback", "昔", "casa", "Il passato dei vostri ninja"],
    [S.au, "Universi alternativi", "異", "universi", "E se fosse andata diversamente?"],
    [S.archivio, "Archivio delle giocate", "庫", "tempio", "Le storie concluse"],
    [S.chiacchiere, "Chiacchiere", "談", "chiacchiere", "Fuori dal personaggio"],
    [S.giochi, "Giochi e contest", "遊", "giochi", "Sondaggi e contest"]
  ].forEach(function (r) { SEC[r[0]] = { id: r[0], n: r[1], k: r[2], img: r[3], s: r[4] }; });

  /* le terre di gioco: una scheda per nazione nell'esploratore */
  var ZONES = [
    { key: "fuoco", n: "Terra del Fuoco", k: "火", v: "Konohagakure", tint: "o", cat: "c65123689", ids: ["65123689", "65123690", "65123691"],
      t: "Foreste senza fine, fiumi lenti e la nazione più ricca del continente. Konoha ospita gli Uzumaki da quarant'anni, e non tutti i suoi consiglieri ne sono felici." },
    { key: "vento", n: "Terra del Vento", k: "風", v: "Sunagakure", tint: "b", cat: "c65123692", ids: ["65123692", "65123693", "65123694"],
      t: "Deserto, carovane e un villaggio che sopravvive a forza di accordi. Suna vende tutto, tranne la propria lealtà." },
    { key: "acqua", n: "Terra dell'Acqua", k: "水", v: "Kirigakure", tint: "o", cat: "c65123695", ids: ["65123695", "65123696", "65123697"],
      t: "Isole nella nebbia e un villaggio che ha smesso di uccidere i propri allievi solo da una generazione. I vecchi metodi non sono morti del tutto." },
    { key: "fulmine", n: "Terra del Fulmine", k: "雷", v: "Kumogakure", tint: "b", cat: "c65123698", ids: ["65123698", "65123699", "65123700"],
      t: "Picchi tra le nuvole e la forza militare più temuta dell'Accordo. Kumo rispetta i patti finché le conviene." },
    { key: "terra", n: "Terra della Terra", k: "土", v: "Iwagakure", tint: "o", cat: "c65123701", ids: ["65123701", "65123702", "65123703"],
      t: "Montagne, miniere, fortezze. Iwa non dimentica nessun torto della Terza Guerra, e conta ancora i debiti." },
    { key: "vortici", n: "Terra dei Vortici", k: "渦", v: "Uzushiogakure", tint: "b", cat: "c65123704", ids: ["65123704", "65123705"],
      t: "Il villaggio dei sigilli rinasce dalle sue rovine. Ogni Kage ha mandato qualcuno ad aiutare, e qualcuno a guardare." },
    { key: "minori", n: "Terre minori", k: "境", v: "Paesi senza Kage", tint: "o", cat: "c65123706", ids: ["65123706", "65123707", "65123708"],
      t: "Pioggia, cascate, confini e covi di nukenin: dove l'Accordo non arriva, si combattono le guerre che i grandi villaggi non possono dichiarare." }
  ];
  var GAME = {};
  ZONES.forEach(function (z) { z.ids.forEach(function (i) { GAME[i] = z; }); });
  var STORY = {}; [S.flashback, S.au, S.archivio].forEach(function (i) { STORY[i] = 1; });
  function isGame(id) { return !!(GAME[id] || STORY[id]); }

  /* il rotolo: tutte le sezioni in ordine */
  var CATS = [
    { n: "Accademia", k: "学", ids: [S.bollettino, S.portale, S.manuale, S.alleanze] },
    { n: "Registro Ninja", k: "録", ids: [S.registro, S.approvate, S.revisione, S.prestavolti, S.legami, S.banco, S.missioni] }
  ].concat(ZONES.map(function (z) { return { n: z.n, k: z.k, ids: z.ids }; })).concat([
    { n: "Oltre la storia", k: "昔", ids: [S.flashback, S.au, S.archivio] },
    { n: "Fuori dal gioco", k: "談", ids: [S.chiacchiere, S.giochi] }
  ]);

  /* villaggi: kanji per i timbri */
  var VILL = [
    [/konoha|foglia|fuoco/, "木", "Konohagakure"], [/suna|sabbia|vento/, "砂", "Sunagakure"], [/kiri|nebbia|acqua/, "霧", "Kirigakure"],
    [/kumo|nuvola|fulmine/, "雲", "Kumogakure"], [/iwa|roccia/, "岩", "Iwagakure"], [/uzu|vortic/, "渦", "Uzushiogakure"],
    [/ame|pioggia/, "雨", "Amegakure"], [/taki|cascata/, "滝", "Takigakure"], [/nukenin|rinnegat|disertor/, "抜", "Nukenin"]
  ];
  /* il villaggio che compare per primo nel testo (cosi' "Uzushiogakure (cresciuta a Konoha)" resta Uzushio) */
  function village(v) {
    var n = norm(v), best = null, at = 1e9;
    for (var i = 0; i < VILL.length; i++) { var m = n.search(VILL[i][0]); if (m >= 0 && m < at) { at = m; best = VILL[i]; } }
    return best ? { k: best[1], n: best[2] } : { k: "忍", n: v || "" };
  }
  /* l'anno del gioco: 2026 = anno 47 dell'Accordo */
  function year() { return new Date().getFullYear() - 1979; }
  var KNUM = ["壱", "弐", "参", "肆", "伍", "陸", "漆", "捌", "玖", "拾", "拾壱"];

  /* ---------- il sistema: dodici azioni in tre attributi ---------- */
  var ATTR = [
    ["tai", "Tai", "Corpo", "体", "stamina", [["colpire", "Colpire"], ["schivare", "Schivare"], ["forzare", "Forzare"], ["celarsi", "Celarsi"]]],
    ["gen", "Gen", "Mente", "幻", "chakra", [["osservare", "Osservare"], ["ingannare", "Ingannare"], ["studiare", "Studiare"], ["persuadere", "Persuadere"]]],
    ["nin", "Nin", "Chakra", "忍", "chakra", [["plasmare", "Plasmare"], ["sigillare", "Sigillare"], ["percepire", "Percepire"], ["curare", "Curare"]]]
  ];
  var ACT = {};
  ATTR.forEach(function (a) { a[5].forEach(function (x) { ACT[x[0]] = { k: x[0], n: x[1], attr: a[0], res: a[4] }; }); });
  function findAct(word) {
    var w = norm(word);
    if (!w || w.length < 3) return null;
    for (var k in ACT) if (k === w || k.indexOf(w) === 0) return ACT[k];
    return null;
  }
  var COST = { E: 1, D: 1, C: 2, B: 3, A: 5, S: 8 };
  var RANKS = [
    [/kage/, 16, "Kage"], [/sannin|leggend/, 15, "Leggenda"], [/anbu/, 13, "ANBU"],
    [/tokubetsu|speciale/, 12, "Jōnin speciale"], [/jonin/, 12, "Jōnin"], [/chunin/, 10, "Chūnin"],
    [/genin/, 8, "Genin"], [/accademia|studente|allievo/, 6, "Studente"]
  ];
  var BINGO = { S: 16, A: 14, B: 12, C: 10, D: 8 };
  function rankBase(r) {
    var n = norm(r);
    for (var i = 0; i < RANKS.length; i++) if (RANKS[i][0].test(n)) return RANKS[i][1];
    var b = n.match(/\brango\s*([sabcd])\b|\b([sabcd])[- ]?rank/);
    if (b) return BINGO[(b[1] || b[2]).toUpperCase()];
    return 8;
  }

  /* ---------- icone (disegnate per Nindō) ---------- */
  var IC = {
    menu: '<path d="M3 6h18M3 12h18M3 18h11"/>',
    x: '<path d="M5 5l14 14M19 5L5 19"/>',
    scroll: '<path d="M6 4h11a3 3 0 0 1 0 6H6zM6 4a3 3 0 0 0 0 6M6 10v8a2 2 0 0 0 2 2h10M9 14h6M9 17h4"/>',
    book: '<path d="M4 5c3-1.5 6-1.5 8 .5 2-2 5-2 8-.5v14c-3-1.5-6-1.5-8 .5-2-2-5-2-8-.5zM12 5.5v14"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    dice: '<path d="M5 3h14l2 2v14l-2 2H5l-2-2V5z"/><circle cx="8.5" cy="8.5" r="1.2"/><circle cx="15.5" cy="15.5" r="1.2"/><circle cx="12" cy="12" r="1.2"/>',
    swirl: '<path d="M12 12c0-1.5 1.5-2.5 3-2 2 .7 2.5 3.4 1 5.2-2 2.4-6 2.2-7.8-.3-2.3-3.2-.8-7.8 2.8-9.1 4.4-1.6 9.4 1.3 10 6"/>',
    seal: '<path d="M4 4h16v16H4z"/><path d="M8 8h8v8H8zM4 4l4 4M20 4l-4 4M4 20l4-4M20 20l-4-4"/>',
    kunai: '<path d="M14 3l7 7-6.5 1.5L8 18l-2-2 6.5-6.5zM6 16l-3 5 5-3"/>',
    coin: '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5h5v5h-5z"/>',
    map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    bolt: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
    heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
    wind: '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>',
    drop: '<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>',
    flame: '<path d="M12 21c-4 0-6.5-2.7-6.5-6.2 0-4.3 4-6.3 4.5-10.3 3 1.8 4 4.8 3.7 6.8 1.3-.6 2-1.8 2.2-3 2 1.8 2.6 4 2.6 6.5 0 3.5-2.5 6.2-6.5 6.2z"/>',
    stone: '<path d="M4 18l3-9 5-4 6 3 2 10z"/><path d="M7 9l5 3 6-4M12 12v6"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    bag: '<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
    star: '<path d="M12 3l2.6 5.8 6.4.6-4.8 4.3 1.4 6.3L12 16.8 6.4 20l1.4-6.3L3 9.4l6.4-.6z"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4"/>'
  };
  function icon(k, cls) { return '<svg class="nd-i' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || "") + "</svg>"; }
  /* la spirale del vortice, disegnata come una spirale di Archimede */
  function spiral(turns, cls) {
    var pts = [], n = turns * 60;
    for (var i = 0; i <= n; i++) {
      var a = (i / 60) * Math.PI * 2, r = 2 + i * (46 / n);
      pts.push((50 + r * Math.cos(a)).toFixed(1) + " " + (50 + r * Math.sin(a)).toFixed(1));
    }
    return '<svg class="' + (cls || "nd-spiral") + '" viewBox="0 0 100 100" aria-hidden="true"><path d="M' + pts.join(" L") + '"/></svg>';
  }

  /* ---------- chi sei ---------- */
  function me() {
    var a = $('.menuwrap a[class^="user"]');
    if (!a) return null;
    var m = a.className.match(/user(\d+)/);
    return { id: m ? m[1] : "", nick: ($(".nick", a) || a).textContent.trim(), href: a.getAttribute("href") };
  }
  function theme(t) {
    if (t) { try { localStorage.setItem("nd:tema", t); } catch (e) {} }
    else { try { t = localStorage.getItem("nd:tema"); } catch (e) {} }
    t = t === "notte" ? "notte" : "giorno";
    H.classList.toggle("nd-notte", t === "notte");
    H.classList.toggle("nd-giorno", t !== "notte");
    $$(".nd-theme").forEach(function (b) { b.innerHTML = icon(t === "notte" ? "sun" : "moon") + "<span>" + (t === "notte" ? "Giorno" : "Notte") + "</span>"; });
    return t;
  }

  /* ---------- la barra: una sola, quella di ForumFree, con dentro la nostra navigazione ---------- */
  function frame() {
    var u = me();
    var nav = el("div", "nd-nav",
      '<button type="button" class="nd-nav-i nd-nav-scroll" data-nd-open="scroll">' + icon("menu") + "<span>Rotolo</span></button>" +
      '<a class="nd-nav-i" href="/">' + icon("swirl") + "<span>Home</span></a>" +
      '<a class="nd-nav-i" href="/?f=' + S.manuale + '">' + icon("book") + "<span>Manuale</span></a>" +
      '<a class="nd-nav-i" href="/?f=' + S.registro + '">' + icon("seal") + "<span>Registro</span></a>" +
      '<a class="nd-nav-i" href="/?f=' + S.missioni + '">' + icon("kunai") + "<span>Missioni</span></a>");
    var logo = el("a", "", '<span class="nd-logo-k">忍道</span><b>NINDŌ</b><small>Naruto GDR</small>');
    logo.id = "nd-logo";
    logo.href = "/";
    var mw = $(".menuwrap:not(.Ghost)");
    if (mw) {
      mw.classList.add("nd-mw");
      mw.insertBefore(nav, mw.firstChild);
      mw.appendChild(logo);
      var th = el("button", "nd-theme nd-theme-mini", "");
      th.type = "button";
      var r = $(":scope > ul.right", mw);
      if (r) r.parentNode.insertBefore(th, r.nextSibling); else mw.appendChild(th);
    } else {
      var bar = el("div", "menuwrap nd-mw nd-mw-own", "");
      bar.appendChild(nav);
      bar.appendChild(logo);
      d.body.insertBefore(bar, d.body.firstChild);
    }
    var side = el("div", "", (u ? '<button type="button" id="nd-edge" data-nd-open="me" title="Il tuo ninja"><span>忍</span><em>Il tuo ninja</em></button>' : "") +
      '<div id="nd-gauge" title="Quanto della pagina hai letto"><i></i><span>チャクラ</span></div>' +
      '<a id="nd-up" href="#" title="Torna su">' + icon("up") + "</a>");
    while (side.firstChild) d.body.appendChild(side.firstChild);
    $("#nd-up").onclick = function (e) { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); };

    /* il rotolo con tutte le sezioni */
    var sc = el("aside", "nd-drawer nd-drawer-l", "");
    sc.id = "nd-scroll";
    var list = CATS.map(function (c, i) {
      return '<li><div class="nd-sc-h"><span class="nd-sc-n">' + KNUM[i] + "</span><b>" + esc(c.n) + '</b><span class="nd-sc-k">' + c.k + "</span></div><ul>" +
        c.ids.map(function (id) { var s = SEC[id]; return '<li><a href="/?f=' + id + '"><span>' + s.k + "</span>" + esc(s.n) + "</a></li>"; }).join("") + "</ul></li>";
    }).join("");
    sc.innerHTML = '<div class="nd-rod"></div><header class="nd-dr-h"><small>巻物 /// il rotolo</small><b>Tutto il mondo ninja</b>' +
      '<button type="button" class="nd-dr-x" data-nd-close title="Chiudi">' + icon("x") + "</button></header>" +
      '<div class="nd-dr-search"></div><ol class="nd-sc-l">' + list + "</ol>" +
      '<footer class="nd-dr-f"><a href="/">' + icon("swirl") + '<span>Home</span></a><a href="/?act=Members">' + icon("user") + '<span>Iscritti</span></a>' +
      '<a href="/?act=Search">' + icon("search") + '<span>Ricerca</span></a><button type="button" class="nd-theme"></button></footer>';
    d.body.appendChild(sc);
    /* la ricerca di ForumFree passa da Google, limitata al forum */
    $(".nd-dr-search", sc).innerHTML = '<form action="https://www.google.com/search" method="get" target="_blank" rel="noopener"><input type="search" name="q" placeholder="Cerca nel forum…" aria-label="Cerca nel forum">' +
      '<input type="hidden" name="as_sitesearch" value="' + esc(location.hostname) + '"><button type="submit" title="Cerca">' + icon("search") + "</button></form>";

    if (u) {
      var m = el("aside", "nd-drawer nd-drawer-l nd-drawer-me", '<div class="nd-rod"></div><header class="nd-dr-h"><small>忍 /// il tuo ninja</small><b>' + esc(u.nick) +
        '</b><button type="button" class="nd-dr-x" data-nd-close title="Chiudi">' + icon("x") + '</button></header><div class="nd-me-b"><p class="nd-wait">Apro il Registro…</p></div>');
      m.id = "nd-me";
      d.body.appendChild(m);
    }
    var scrim = el("div", "", "");
    scrim.id = "nd-scrim";
    d.body.appendChild(scrim);

    function close() {
      $$(".nd-drawer.on").forEach(function (x) { x.classList.remove("on"); });
      H.classList.remove("nd-dr-open");
    }
    function open(which) {
      close();
      var t = $("#nd-" + which);
      if (!t) return;
      t.classList.add("on");
      H.classList.add("nd-dr-open");
      if (which === "me") fillMe(t, u);
    }
    d.addEventListener("click", function (e) {
      var o = e.target.closest("[data-nd-open]");
      if (o) { e.preventDefault(); var w = o.getAttribute("data-nd-open"); if ($("#nd-" + w + ".on")) close(); else open(w); return; }
      if (e.target.closest("[data-nd-close]") || e.target.id === "nd-scrim") { close(); return; }
      var th = e.target.closest(".nd-theme");
      if (th) { theme(H.classList.contains("nd-notte") ? "giorno" : "notte"); }
    });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    theme();

    /* il misuratore di chakra della pagina */
    var g = $("#nd-gauge i");
    onScroll(function () {
      var max = d.documentElement.scrollHeight - innerHeight;
      g.style.height = (max > 0 ? Math.min(100, (scrollY / max) * 100) : 100) + "%";
      H.classList.toggle("nd-scrolled", scrollY > 60);
    });
  }

  function fillMe(box, u) {
    var b = $(".nd-me-b", box);
    if (b.getAttribute("data-done")) return;
    registry().then(function (reg) {
      var mine = reg.byUser[u.id] || [];
      b.setAttribute("data-done", "1");
      if (!mine.length) {
        b.innerHTML = '<div class="nd-me-empty"><span class="nd-me-k">忍</span><p>Non hai ancora un ninja nel Registro.</p>' +
          (T.scheda ? '<a class="nd-btn nd-btn-o" href="/?t=' + T.scheda + '">' + icon("scroll") + " Il modello di scheda</a>" : "") +
          '<a class="nd-btn" href="/?f=' + S.prestavolti + '">' + icon("eye") + " Prenota un volto</a>" +
          '<a class="nd-btn" href="/?f=' + S.revisione + '">' + icon("plus") + " Invia la scheda</a></div>";
        return;
      }
      Promise.all(mine.map(function (x) { return sheet(x.tid); })).then(function (list) {
        b.innerHTML = list.map(function (c) { return miniCard(c); }).join("") +
          '<button type="button" class="nd-btn nd-me-r">' + icon("refresh") + " Ricarica dal Registro</button>";
        $(".nd-me-r", b).onclick = function () { store.wipe("sh:"); store.del("reg"); b.removeAttribute("data-done"); b.innerHTML = '<p class="nd-wait">Ricarico…</p>'; fillMe(box, u); };
      });
    });
  }
  function portrait(c, cls) {
    var v = village(c.villaggio);
    return '<span class="' + (cls || "nd-por") + (c.ritratto ? "" : " nd-por-k") + '"' + (c.ritratto ? ' style="--p:url(\'' + esc(c.ritratto) + "')\"" : "") + ">" +
      (c.ritratto ? "" : '<b>' + esc(c.kanji || v.k) + "</b>" + spiral(4)) + "</span>";
  }
  function miniCard(c) {
    var v = village(c.villaggio);
    return '<a class="nd-mini" href="/?t=' + c.tid + '">' + portrait(c) + '<span class="nd-mini-t"><small>' + esc(v.n) + " /// " + esc(c.rango || "") + "</small><b>" + esc(c.nome) + "</b>" +
      '<span class="nd-mini-p"><em class="c">' + c.maxC + ' chakra</em><em class="s">' + c.maxS + " stamina</em>" + (c.ryo ? "<em>" + esc(c.ryo) + " ryō</em>" : "") + "</span></span></a>";
  }

  /* ---------- dati della home presi dalla pagina di ForumFree ---------- */
  function boardData() {
    var F = {};
    $$("ul.board li[id^=f]").forEach(function (li) {
      var id = li.id.slice(1), a = $(".bb h3 a", li), z = $(".zz", li);
      var o = {
        id: id, n: a ? a.textContent.trim() : "", href: "/?f=" + id,
        desc: (($(".bb .desc", li) || {}).textContent || "").trim(),
        topics: num(($(".topics em", li) || {}).textContent), replies: num(($(".replies em", li) || {}).textContent),
        fresh: /(^|\s)on(\s|$)/.test(li.className), last: null
      };
      if (z) {
        var w = $(".where a", z), who = $(".who a", z);
        if (w) o.last = { when: (($(".when", z) || {}).textContent || "").trim(), t: w.textContent.trim(), href: w.getAttribute("href"), who: who ? who.textContent.trim() : "", whoHref: who ? who.getAttribute("href") : "" };
      }
      F[id] = o;
    });
    return F;
  }
  function statsData() {
    var o = { online: [] }, b = $("ul.stats li.bottom"), t = $("ul.stats li.top");
    if (b) {
      $$(".zz span", b).forEach(function (s) {
        var B = s.querySelector(":scope > b"), L = s.querySelector(":scope > span");
        if (B && L) o[norm(L.textContent)] = B.textContent.trim();
      });
      var lr = $(".lastreg dd a", b);
      if (lr) o.last = { n: lr.textContent.trim(), href: lr.getAttribute("href") };
    }
    if (t) o.online = $$("ol.users li a", t).map(function (a) { return { n: a.textContent.trim(), href: a.getAttribute("href") }; });
    return o;
  }
  function parseWhen(s) {
    s = String(s || "");
    var now = new Date(), hm = s.match(/(\d{1,2}):(\d{2})/) || [], m, x;
    if (/oggi/i.test(s)) { x = new Date(now); x.setHours(+hm[1] || 0, +hm[2] || 0, 0, 0); return x; }
    if (/ieri/i.test(s)) { x = new Date(now); x.setDate(x.getDate() - 1); x.setHours(+hm[1] || 0, +hm[2] || 0, 0, 0); return x; }
    if ((m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/))) { var y = +m[3]; if (y < 100) y += 2000; return new Date(y, +m[2] - 1, +m[1], +hm[1] || 0, +hm[2] || 0); }
    return new Date(0);
  }
  function short(s) { return String(s || "").replace(/,?\s*\d{1,2}:\d{2}$/, "").replace(/\/20(\d\d)/, "/$1"); }
  function homeCfg() {
    var c = $("#nd-home-cfg"), o = { intro: "", news: [], quotes: [], arc: null };
    if (!c) return o;
    var i = $("[data-intro]", c);
    if (i) o.intro = i.innerHTML;
    $$("[data-news]", c).forEach(function (n) { o.news.push({ date: n.getAttribute("data-date") || "", title: n.getAttribute("data-title") || "", href: n.getAttribute("data-href") || "", html: n.innerHTML }); });
    $$("[data-quote]", c).forEach(function (q) { o.quotes.push({ who: q.getAttribute("data-who") || "", html: q.innerHTML }); });
    var a = $("[data-arc]", c);
    if (a) o.arc = { num: a.getAttribute("data-num") || "I", title: a.getAttribute("data-title") || "", pct: +(a.getAttribute("data-progress") || 0), href: a.getAttribute("data-href") || "", html: a.innerHTML };
    return o;
  }

  /* ---------- pezzi riutilizzati ---------- */
  function label(k, t) { return '<span class="nd-label"><span>' + k + "</span><b>" + esc(t) + "</b></span>"; }
  function ghost(word, lab, id) {
    return '<header class="nd-ghost"' + (id ? ' id="' + id + '"' : "") + '><span class="nd-ghost-w" aria-hidden="true">' + esc(word) + '</span><h2 class="nd-ghost-l">' + esc(lab || word) + "</h2></header>";
  }
  function duo(src, tint, cls, inner, href) {
    var tag = href ? "a" : "div";
    return "<" + tag + ' class="nd-duo nd-duo-' + (tint || "o") + (cls ? " " + cls : "") + '"' + (href ? ' href="' + href + '"' : "") + '><img src="' + src + '" alt="" loading="lazy"><i class="nd-br"></i>' + (inner || "") + "</" + tag + ">";
  }
  function lastRow(l, dark) {
    if (!l) return '<div class="nd-last nd-last-0">Ancora nessuna discussione: tocca a te aprire la prima.</div>';
    return '<a class="nd-last' + (dark ? " nd-last-d" : "") + '" href="' + esc(l.href) + '"><b>' + esc(l.t) + '</b><span class="nd-tags"><em>' + esc(l.who) + "</em><em>" + esc(short(l.when)) + "</em><i>" + icon("arrow") + "</i></span></a>";
  }
  function row(f, F) {
    var s = SEC[f] || { n: "", k: "", s: "" }, o = F[f] || { topics: 0, replies: 0, desc: "" };
    return '<article class="nd-row' + (o.fresh ? " nd-fresh" : "") + '"><a class="nd-row-h" href="/?f=' + f + '"><b>' + esc(s.n || o.n) + '</b><i class="nd-row-l"></i><span>' + o.topics + " discussioni /// " + o.replies + " messaggi</span></a>" +
      '<div class="nd-row-b">' + duo(img(s.img), "o", "nd-row-i", '<span class="nd-row-k">' + s.k + "</span>", "/?f=" + f) +
      '<div class="nd-row-c">' + lastRow(o.last) + '<p class="nd-row-d">' + esc(o.desc || s.s) + "</p></div></div></article>";
  }

  /* ---------- la home ---------- */
  function homePage() {
    var cont = $(".container");
    if (!cont || !$("ul.board")) return;
    H.classList.add("nd-p-home");
    var F = boardData(), ST = statsData(), C = homeCfg(), yr = year();
    var all = Object.keys(F).map(function (k) { return F[k]; });
    var latest = all.filter(function (o) { return o.last; }).sort(function (a, b) { return parseWhen(b.last.when) - parseWhen(a.last.when); }).slice(0, 5);
    var arc = C.arc || { num: "I", title: "Il Vortice si risveglia", pct: 5, href: "/?f=" + S.bollettino, html: "" };
    var mondo = T.mondo ? "/?t=" + T.mondo : "/?f=" + S.manuale;

    var hero = '<section class="nd-hero" id="nd-top">' +
      '<div class="nd-hero-bg"><img src="' + img("hero") + '" alt=""></div><div class="nd-hero-fx"></div>' + spiral(7, "nd-spiral nd-hero-sp") +
      '<div class="nd-hero-rule nd-hero-rt"><span>Naruto GDR /// anno ' + yr + " dell'Accordo /// arco " + esc(arc.num) + ": " + esc(arc.title) + "</span><span>Play by forum /// solo personaggi originali</span></div>" +
      '<div class="nd-hero-kj" aria-hidden="true">忍道</div>' +
      '<div class="nd-hero-c"><p class="nd-hero-tag">È tempo di scegliere la tua via</p><h1 class="nd-hero-t" data-t="NINDŌ">NINDŌ</h1>' +
      '<div class="nd-hero-rule nd-hero-rm"></div><p class="nd-hero-sub">Cinque villaggi · un\'alleanza che scricchiola · i sigilli degli Uzumaki che si spezzano</p></div>' +
      '<a class="nd-hero-dn" href="#nd-intro">' + icon("arrow") + "<span>entra nel mondo</span></a></section>";

    var news = (C.news.length ? C.news : [{ date: "", title: "Il Bollettino è vuoto", href: "/?f=" + S.bollettino, html: "Le notizie dello staff arriveranno qui." }]).slice(0, 4).map(function (n) {
      return '<li><b>' + esc(n.date) + " :</b> " + (n.href ? '<a href="' + esc(n.href) + '">' + esc(n.title) + "</a>" : esc(n.title)) + (n.html ? " " + n.html : "") + "</li>";
    }).join("");
    var lat = latest.length ? latest.map(function (o) {
      return '<a class="nd-lp" href="' + esc(o.last.href) + '"><b>' + esc(o.last.t) + '</b><span>di <em>' + esc(o.last.who) + "</em> · " + esc((SEC[o.id] || {}).n || o.n) + "</span><small>" + esc(o.last.when) + "</small></a>";
    }).join("") : '<div class="nd-lp nd-lp-0"><b>Silenzio nel villaggio</b><span>I primi messaggi compariranno qui.</span></div>';
    var thumbs = [[S.prestavolti, "prestavolti"], [S.legami, "legami"], [S.banco, "banco"]].map(function (x) {
      return duo(img(x[1]), "b", "nd-thumb", '<span class="nd-thumb-t">' + esc(SEC[x[0]].n) + "</span>", "/?f=" + x[0]);
    }).join("");
    var dock = [["nd-intro", "Ingresso"], ["nd-via", "La via"], ["nd-acc", "Accademia"], ["nd-reg", "Registro"], ["nd-naz", "Nazioni"], ["nd-foot", "Il mondo oggi"]].map(function (x, i) {
      return '<a href="#' + x[0] + '" title="' + x[1] + '"><span>' + KNUM[i] + "</span><em>" + x[1] + "</em></a>";
    }).join("");
    var intro = '<section class="nd-intro nd-wrap" id="nd-intro">' +
      '<div class="nd-box nd-what">' + label("何", "Che cos'è Nindō?") + '<div class="nd-what-t">' + (C.intro || "<p>Un gioco di ruolo play by forum nel mondo di Naruto.</p>") + "</div></div>" +
      '<div class="nd-news"><div class="nd-box nd-news-c">' + label("報", "Bollettino") + "<ul>" + news + '</ul><a class="nd-more" href="/?f=' + S.bollettino + '">tutto il Bollettino ' + icon("arrow") + '</a></div><div class="nd-thumbs">' + thumbs + "</div></div>" +
      '<div class="nd-cards">' + duo(img("manuale"), "o", "nd-card", '<span class="nd-card-t"><small>巻 /// leggi prima</small><b>Il Manuale</b></span>', mondo) +
      duo(img("registro"), "b", "nd-card", '<span class="nd-card-t"><small>録 /// crea il tuo ninja</small><b>Il Registro</b></span>', T.scheda ? "/?t=" + T.scheda : "/?f=" + S.registro) + "</div>" +
      '<div class="nd-latest">' + lat + "</div>" +
      '<nav class="nd-dock" aria-label="Indice della home"><small>目次</small>' + dock + '<span class="nd-dock-w">Indice</span></nav></section>';

    var paths = [["Il mondo", "Anno " + yr + ", cinque nazioni", "mondo", T.mondo], ["Le regole", "I patti del villaggio", "tempio", T.regole], ["Il sistema", "Chakra, stamina, dadi", "campi", T.sistema], ["La scheda", "Crea il tuo ninja", "notte", T.scheda]];
    var via = '<section class="nd-via nd-wrap" id="nd-via"><div class="nd-via-in">' +
      '<div class="nd-via-art" aria-hidden="true"><span class="nd-via-brush">忍</span>' + spiral(5, "nd-spiral nd-via-sp") + '<span class="nd-via-ink"></span></div>' +
      '<h2 class="nd-via-t"><span>La via</span><span>del ninja</span></h2><div class="nd-via-p">' +
      paths.map(function (p, i) {
        return '<a class="nd-slant nd-duo nd-duo-' + (i % 2 ? "b" : "o") + '" href="' + (p[3] ? "/?t=" + p[3] : "/?f=" + S.manuale) + '"><img src="' + img(p[2]) + '" alt="" loading="lazy"><span><small>' + KNUM[i] + " /// " + esc(p[1]) + "</small><b>" + esc(p[0]) + "</b></span></a>";
      }).join("") + "</div></div></section>";

    var acc = '<section class="nd-cat nd-wrap" id="nd-acc">' + ghost("Accademia", "Accademia") + '<div class="nd-rows">' +
      [S.bollettino, S.portale, S.manuale, S.alleanze].map(function (f) { return row(f, F); }).join("") + "</div></section>";

    var vils = ["Konohagakure", "Sunagakure", "Kirigakure", "Kumogakure", "Iwagakure", "Uzushiogakure", "Nukenin"];
    var side = [S.revisione, S.prestavolti, S.legami, S.banco, S.missioni].map(function (f) {
      var o = F[f] || {};
      return '<a class="nd-reg-r" href="/?f=' + f + '"><span class="nd-reg-k">' + SEC[f].k + "</span><b>" + esc(SEC[f].n) + "</b><em>" + (o.topics || 0) + "</em></a>";
    }).join("");
    var lastSheet = (F[S.approvate] || {}).last;
    var reg = '<section class="nd-cat nd-wrap" id="nd-reg">' + ghost("Registro", "Registro Ninja") +
      '<div class="nd-reg"><div class="nd-reg-main"><h3 class="nd-big"><span>Ninja</span><span>registrati</span></h3>' + portraitBurst() +
      '<div class="nd-reg-v">' + vils.map(function (v) { var vv = village(v); return '<a href="/?f=' + S.approvate + "#" + encodeURIComponent(v) + '" data-v="' + v + '"><span>' + vv.k + "</span><b>" + v + '</b><em class="nd-reg-n">·</em></a>'; }).join("") + "</div>" +
      '<div class="nd-reg-last">' + label("印", "Ultima scheda") + lastRow(lastSheet, true) + "</div></div>" +
      '<aside class="nd-reg-side"><div class="nd-reg-sh">' + label("録", "Lo sportello") + "</div>" + side +
      (T.scheda ? '<a class="nd-btn nd-btn-o" href="/?t=' + T.scheda + '">' + icon("scroll") + " Il modello di scheda</a>" : "") + "</aside></div></section>";

    var arcB = '<section class="nd-arc nd-wrap"><div class="nd-arc-in">' + duo(img("arco"), "b", "nd-arc-bg") +
      '<div class="nd-arc-t"><small class="nd-lab">Arco ' + esc(arc.num) + " /// anno " + yr + "</small><h3>" + esc(arc.title) + "</h3>" + (arc.html ? '<div class="nd-arc-x">' + arc.html + "</div>" : "") +
      '<div class="nd-arc-bar"><i style="width:' + Math.max(2, Math.min(100, arc.pct)) + '%"></i><span>' + arc.pct + "% dell'arco</span></div>" +
      (arc.href ? '<a class="nd-btn nd-btn-w" href="' + esc(arc.href) + '">' + icon("arrow") + " Segui l'arco</a>" : "") + "</div>" + spiral(5, "nd-spiral nd-arc-sp") + "</div></section>";

    var zx = '<section class="nd-cat nd-wrap" id="nd-naz">' + ghost("Nazioni", "Le terre di gioco") + '<div class="nd-zx"><nav class="nd-zx-tabs">' +
      ZONES.map(function (z, i) { return '<button type="button" class="' + (i ? "" : "on") + '" data-z="' + z.key + '"><span>' + z.k + "</span><b>" + esc(z.n.replace(/^Terra (del|della|dei) |^Terra dell'/, "")) + "</b></button>"; }).join("") + "</nav>" +
      ZONES.map(function (z, i) {
        var items = z.ids.map(function (id, j) {
          return '<li><button type="button" class="nd-zx-li' + (j ? "" : " on") + '" data-s="' + id + '" style="--img:url(\'' + img(SEC[id].img) + "')\"><b>" + esc(SEC[id].n) + "</b><span>" + SEC[id].k + "</span></button></li>";
        }).join("");
        var views = z.ids.map(function (id, j) {
          var o = F[id] || { topics: 0, replies: 0 }, s = SEC[id];
          return '<div class="nd-zx-v' + (j ? "" : " on") + '" data-s="' + id + '">' +
            duo(img(s.img), z.tint, "nd-zx-img", '<span class="nd-zx-it"><b>' + esc(s.n) + "</b><small>" + esc(s.s) + "</small></span>", "/?f=" + id) +
            '<div class="nd-zx-btns"><a href="/?f=' + id + '">' + icon("map") + " Entra nella sezione</a>" + (o.last ? '<a href="' + esc(o.last.href) + '">' + icon("arrow") + " Ultima giocata</a>" : '<a href="/?act=Post&amp;CODE=00&amp;f=' + id + '">' + icon("plus") + " Apri una giocata</a>") + "</div>" +
            '<div class="nd-zx-d"><p>' + esc(o.desc || s.s) + "</p></div>" +
            '<div class="nd-zx-n"><span><b>' + o.topics + "</b> discussioni</span><span><b>" + o.replies + "</b> messaggi</span></div>" + lastRow(o.last, true) + "</div>";
        }).join("");
        return '<div class="nd-zx-p' + (i ? "" : " on") + '" data-z="' + z.key + '"><h3 class="nd-zx-t"><span>' + esc(z.n) + '</span><em aria-hidden="true">' + z.k + "</em></h3>" +
          '<p class="nd-zx-i"><b>' + esc(z.v) + ".</b> " + esc(z.t) + '</p><div class="nd-zx-g"><ul class="nd-zx-l">' + items + "</ul>" + views + "</div></div>";
      }).join("") + "</div></section>";

    var more = '<section class="nd-cat nd-wrap nd-more2">' + ghost("Altrove", "Oltre la storia · Fuori dal gioco") + '<div class="nd-rows nd-rows-2">' +
      [S.flashback, S.au, S.archivio, S.chiacchiere, S.giochi].map(function (f) { return row(f, F); }).join("") + "</div></section>";

    var q = C.quotes.length ? C.quotes[Math.floor(Date.now() / 864e5) % C.quotes.length] : null;
    var foot = '<section class="nd-foot nd-wrap" id="nd-foot"><div class="nd-foot-g">' +
      '<div class="nd-num"><b>' + (ST.messaggi || "0") + "</b><span>messaggi</span></div>" +
      '<div class="nd-num"><b>' + (ST.utenti || "0") + "</b><span>ninja iscritti</span></div>" +
      '<div class="nd-num"><b>' + (ST.discussioni || "0") + "</b><span>discussioni</span></div>" +
      '<div class="nd-box nd-newest">' + label("新", "Ultimo arrivato") + (ST.last ? '<a href="' + esc(ST.last.href) + '"><b>' + esc(ST.last.n) + "</b><span>benvenuto al villaggio</span></a>" : "<b>—</b>") + "</div>" +
      '<div class="nd-box nd-online">' + label("今", "Connessi ora") + '<div class="nd-online-l">' + (ST.online.length ? ST.online.map(function (u) { return '<a href="' + esc(u.href) + '">' + esc(u.n) + "</a>"; }).join("") : "<em>nessuno in vista</em>") + "</div></div>" +
      '<div class="nd-box nd-tagbox">' + label("話", "Messaggi veloci") + '<div class="nd-tag-slot"></div></div>' +
      (q ? '<blockquote class="nd-quote"><span class="nd-quote-k">言</span><div>' + q.html + "</div><cite>" + esc(q.who) + "</cite></blockquote>" : "") +
      '<div class="nd-credit"><span>Nindō · Naruto GDR</span><span>Skin e sistema: <b>Skylark</b></span><span>Naruto © Masashi Kishimoto · illustrazioni Pixabay e vecchio archivio</span></div></div></section>';

    var home = el("div", "nd-home", hero + intro + via + acc + reg + arcB + zx + more + foot);
    home.id = "nd-home";
    cont.insertBefore(home, cont.firstChild);
    var tag = $(".container div.tag");
    if (tag) $(".nd-tag-slot", home).appendChild(tag);

    /* esploratore delle nazioni */
    home.addEventListener("click", function (e) {
      var zb = e.target.closest(".nd-zx-tabs button");
      if (zb) {
        var k = zb.getAttribute("data-z");
        $$(".nd-zx-tabs button", home).forEach(function (b) { b.classList.toggle("on", b === zb); });
        $$(".nd-zx-p", home).forEach(function (p) { p.classList.toggle("on", p.getAttribute("data-z") === k); });
        return;
      }
      var sb = e.target.closest(".nd-zx-li");
      if (sb) {
        var p = sb.closest(".nd-zx-p"), id = sb.getAttribute("data-s");
        $$(".nd-zx-li", p).forEach(function (b) { b.classList.toggle("on", b === sb); });
        $$(".nd-zx-v", p).forEach(function (v) { v.classList.toggle("on", v.getAttribute("data-s") === id); });
      }
    });
    /* quanti ninja per villaggio */
    registry().then(function (r) {
      var cnt = {};
      r.list.forEach(function (x) { var v = village(x.desc || x.title).n; cnt[v] = (cnt[v] || 0) + 1; });
      $$(".nd-reg-v a", home).forEach(function (a) { $(".nd-reg-n", a).textContent = cnt[a.getAttribute("data-v")] || 0; });
      var tot = $(".nd-reg-main .nd-big", home);
      if (tot) tot.setAttribute("data-n", r.list.length);
      /* l'ultima scheda approvata (la sezione e' una sottosezione, la home non la elenca) */
      var lastBox = $(".nd-reg-last", home), x = r.list[0];
      if (lastBox && x) {
        var old = $(".nd-last", lastBox);
        var a = el("a", "nd-last nd-last-d", "<b>" + esc(x.title) + '</b><span class="nd-tags"><em>' + esc(x.desc || "") + "</em><em>" + esc(x.nick) + "</em><i>" + icon("arrow") + "</i></span>");
        a.href = "/?t=" + x.tid;
        if (old) old.replaceWith(a); else lastBox.appendChild(a);
      }
    });
  }
  /* il ventaglio di kanji dietro "Ninja registrati" */
  function portraitBurst() {
    return '<div class="nd-burst" aria-hidden="true">' + ["木", "砂", "霧", "雲", "岩", "渦"].map(function (k, i) { return '<span style="--i:' + i + '">' + k + "</span>"; }).join("") + "</div>";
  }

  /* ---------- pagina di una sezione ---------- */
  function catOf(id) {
    var z = GAME[id];
    if (z) return z.n;
    for (var i = 0; i < CATS.length; i++) if (CATS[i].ids.indexOf(id) >= 0) return CATS[i].n;
    return "";
  }
  function sectionHero(id, title) {
    var s = SEC[id] || { n: title || d.title, k: "忍", img: "hero", s: "" }, z = GAME[id];
    return '<section class="nd-sh">' + duo(img(s.img), z ? z.tint : "o", "nd-sh-img") +
      '<div class="nd-sh-t"><small class="nd-lab">Nindō /// ' + esc(catOf(id) || "Forum") + " /// " + esc(s.n) + "</small><h1>" + esc(s.n) + "</h1>" +
      '<p>' + esc(z && z.ids[0] === id ? z.t : s.s) + "</p></div>" + '<span class="nd-sh-k" aria-hidden="true">' + s.k + "</span></section>";
  }
  function forumPage() {
    var fo = $(".forum");
    if (!fo) return;
    var f = param("f");
    H.classList.add("nd-p-forum");
    H.setAttribute("data-nd-sec", f);
    if (isGame(f)) H.classList.add("nd-game");
    var cont = $(".container"), nav = $(".container > ul.nav");
    var hero = el("div", "", sectionHero(f)).firstChild;
    cont.insertBefore(hero, nav ? nav.nextSibling : cont.firstChild);
    $$("ol.big_list > li", fo).forEach(function (li, i) {
      li.setAttribute("data-n", (i + 1 < 10 ? "0" : "") + (i + 1));
    });
    if (f === S.approvate) villageFilter(fo);
  }
  function villageFilter(fo) {
    var rows = $$("ol.big_list > li", fo);
    if (!rows.length) return;
    var cnt = {};
    rows.forEach(function (li) {
      var v = village((($(".bb .desc", li) || {}).textContent || "") + " " + (($(".bb h3", li) || {}).textContent || "")).n || "Altro";
      li.setAttribute("data-v", v);
      cnt[v] = (cnt[v] || 0) + 1;
    });
    var bar = el("div", "nd-filter", '<button type="button" class="on" data-v="">Tutti <em>' + rows.length + "</em></button>" +
      Object.keys(cnt).map(function (v) { return '<button type="button" data-v="' + esc(v) + '"><span>' + village(v).k + "</span>" + esc(v) + " <em>" + cnt[v] + "</em></button>"; }).join(""));
    fo.parentNode.insertBefore(bar, fo);
    function apply(v) {
      $$("button", bar).forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-v") === v); });
      rows.forEach(function (li) { li.style.display = !v || li.getAttribute("data-v") === v ? "" : "none"; });
    }
    bar.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) apply(b.getAttribute("data-v")); });
    var h = decodeURIComponent(location.hash.slice(1));
    if (h && cnt[h]) apply(h);
  }

  /* ---------- il Registro: schede approvate e Libro Bingo ---------- */
  var KEYS = {
    "nome": "nome", "nome completo": "nome", "kanji": "kanji", "ritratto": "ritratto", "immagine": "ritratto", "avatar": "ritratto",
    "eta": "eta", "villaggio": "villaggio", "villaggio d'origine": "villaggio", "rango": "rango", "grado": "rango",
    "clan": "clan", "famiglia": "clan", "specializzazione": "spec", "specialita": "spec",
    "natura del chakra": "natura", "nature del chakra": "natura", "natura": "natura", "elementi": "natura",
    "kekkei genkai": "kekkei", "abilita innata": "kekkei", "nindo": "nindo", "interpretato da": "player", "giocatore": "player",
    "ryo": "ryo", "chakra": "chakra", "stamina": "stamina", "bonus chakra": "bchakra", "bonus stamina": "bstamina",
    "prestavolto": "volto", "volto": "volto",
    "jutsu": "jutsu", "tecniche": "jutsu", "equipaggiamento": "equip", "inventario": "equip",
    "aspetto": "aspetto", "aspetto fisico": "aspetto", "carattere": "carattere", "storia": "storia", "abilita": "abilita", "note": "note"
  };
  var LONG = { jutsu: 1, equip: 1, aspetto: 1, carattere: 1, storia: 1, abilita: 1, note: 1 };
  var TEXTS = [["aspetto", "Aspetto"], ["carattere", "Carattere"], ["storia", "Storia"], ["abilita", "Abilità"], ["note", "Note"]];

  function postBody(p) { return $("table.color > tbody > tr:last-child > td", p) || $("table.color td", p); }
  function textLines(node) {
    var c = node.cloneNode(true);
    $$("img", c).forEach(function (i) { i.replaceWith(" " + (i.getAttribute("src") || "") + " "); });
    /* ForumFree accorcia i link lunghi ("...") nel testo: si usa l'indirizzo vero */
    $$("a[href]", c).forEach(function (a) { if (/^https?:/.test(a.getAttribute("href")) && /^https?:\/\//.test(a.textContent.trim())) a.replaceWith(a.getAttribute("href")); });
    $$("br", c).forEach(function (b) { b.replaceWith("\n"); });
    $$("p,div,li,tr,h1,h2,h3,h4,blockquote,table", c).forEach(function (e) { e.append("\n"); });
    return c.textContent.split("\n");
  }
  function addJutsu(c, line) {
    line = line.replace(/^[\s\-–•*·►▸]+/, "").trim();
    if (!line || /^\(.*\)$/.test(line)) return;
    var parts = line.split("|").map(function (x) { return x.trim(); }).filter(Boolean);
    var j = { n: parts[0], r: "", act: "", cost: 0, t: "", res: "chakra" };
    var pm = j.n.match(/\s*\(([EDCBAS])\)\s*$/i);
    if (pm) { j.r = pm[1].toUpperCase(); j.n = j.n.replace(pm[0], ""); }
    parts.slice(1).forEach(function (p) {
      var n = norm(p), m;
      if ((m = n.match(/^(?:rango\s*)?([edcbas])$/))) j.r = m[1].toUpperCase();
      else if ((m = n.match(/^(?:costo\s*)?(\d+)(?:\s*(chakra|stamina))?$/))) { j.cost = +m[1]; if (m[2]) j.res = m[2]; }
      else if (findAct(n) && !j.act) j.act = findAct(n).k;
      else j.t = j.t ? j.t + " · " + p : p;
    });
    var ty = norm(j.t);
    if (/taijutsu|kenjutsu/.test(ty) || (!/ninjutsu|genjutsu|fuinjutsu|iryo|medic/.test(ty) && j.act && ACT[j.act].attr === "tai")) j.res = "stamina";
    if (!j.cost) j.cost = COST[j.r] || 2;
    c.jutsu.push(j);
  }
  function parseSheet(td, title) {
    var c = { act: {}, jutsu: [], text: {} }, cur = null;
    textLines(td).forEach(function (raw) {
      var line = raw.replace(/ /g, " ").trim();
      var m = line.match(/^([^:]{2,32}?)\s*:\s*(.*)$/), key = null;
      if (m && !/https?$/i.test(m[1])) {
        var k = norm(m[1]).replace(/^[\s\-•*]+/, "");
        if (KEYS[k]) key = KEYS[k];
        else if (ACT[k]) key = "act:" + k;
      }
      if (key) {
        cur = null;
        var val = m[2].trim();
        if (key.indexOf("act:") === 0) {
          var dots = (val.match(/[●•■★◆]/g) || []).length;
          c.act[key.slice(4)] = Math.max(0, Math.min(5, num(val) || dots));
          return;
        }
        if (LONG[key]) {
          cur = key;
          if (key === "jutsu") { if (val) addJutsu(c, val); }
          else c.text[key] = val ? [val] : [];
          return;
        }
        c[key] = val;
        return;
      }
      if (!cur) return;
      if (cur === "jutsu") { if (line) addJutsu(c, line); return; }
      if (!line) { if (c.text[cur].length) c.text[cur].push(""); return; }
      c.text[cur].push(line);
    });
    if (c.ritratto) { var u = c.ritratto.match(/https?:\/\/\S+/); c.ritratto = u ? u[0] : ""; }
    if (!c.nome) c.nome = title || "Ninja senza nome";
    finish(c);
    return c;
  }
  function finish(c) {
    c.attr = {};
    ATTR.forEach(function (a) { c.attr[a[0]] = a[5].filter(function (x) { return (c.act[x[0]] || 0) > 0; }).length; });
    c.base = rankBase(c.rango);
    c.maxC = num(c.chakra) || c.base + 2 * c.attr.nin + num(c.bchakra);
    c.maxS = num(c.stamina) || c.base + 2 * c.attr.tai + num(c.bstamina);
    return c;
  }
  function topicRows(doc) {
    return $$("ol.big_list > li", doc).map(function (li) {
      var a = $(".bb h3 a", li) || $("h3 a", li);
      if (!a) return null;
      var t = param("t", a.getAttribute("href")) || ((li.className.match(/\bt(\d{5,})\b/) || [])[1]);
      var mm = li.className.match(/\bm(\d+)\b/), au = $(".xx a", li);
      return { tid: t, title: a.textContent.trim(), desc: (($(".bb .desc", li) || $(".bb h4", li) || {}).textContent || "").trim(), uid: mm ? mm[1] : "", nick: au ? au.textContent.trim() : "" };
    }).filter(function (x) { return x && x.tid; });
  }
  var regP = null;
  function registry(force) {
    if (!force) { var r = store.get("reg", 6e5); if (r) return Promise.resolve(r); }
    if (regP && !force) return regP;
    regP = getDoc("/?f=" + S.approvate).then(function (doc) {
      var reg = { byUser: {}, byNick: {}, list: [] };
      function add(rows) {
        rows.forEach(function (x) {
          if (reg.list.some(function (y) { return y.tid === x.tid; })) return;
          reg.list.push(x);
          (reg.byUser[x.uid] = reg.byUser[x.uid] || []).push(x);
          (reg.byNick[norm(x.nick)] = reg.byNick[norm(x.nick)] || []).push(x);
        });
      }
      add(topicRows(doc));
      var steps = [];
      $$('a[href*="st="]', doc).forEach(function (a) { var s = +param("st", a.getAttribute("href")); if (s && steps.indexOf(s) < 0) steps.push(s); });
      return Promise.all(steps.slice(0, 8).map(function (s) { return getDoc("/?f=" + S.approvate + "&st=" + s).catch(function () { return null; }); }))
        .then(function (docs) { docs.forEach(function (x) { if (x) add(topicRows(x)); }); store.set("reg", reg); return reg; });
    }).catch(function () { return { byUser: {}, byNick: {}, list: [] }; });
    return regP;
  }
  var shP = {};
  function sheet(tid, force) {
    if (!force) { var s = store.get("sh:" + tid, 6e5); if (s) return Promise.resolve(s); }
    if (shP[tid] && !force) return shP[tid];
    shP[tid] = getDoc("/?t=" + tid).then(function (doc) {
      var p = $("li.post", doc), h1 = $(".mback_center h1", doc) || $(".mtitle h1", doc);
      var c = p ? parseSheet(postBody(p), h1 ? h1.textContent.trim() : "") : finish({ nome: "?", act: {}, jutsu: [], text: {} });
      c.tid = tid;
      store.set("sh:" + tid, c);
      return c;
    }).catch(function () { return null; });
    return shP[tid];
  }

  function dotsHTML(n, max) {
    var s = "";
    for (var i = 0; i < (max || 4); i++) s += '<i class="' + (i < n ? "on" : "") + '"></i>';
    return '<span class="nd-dots">' + s + "</span>";
  }
  function paras(lines) {
    var out = [], cur = [];
    (lines || []).forEach(function (l) { if (!l) { if (cur.length) out.push(cur.join(" ")); cur = []; } else cur.push(l); });
    if (cur.length) out.push(cur.join(" "));
    return out.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
  }
  /* la scheda diventa una pagina del Libro Bingo */
  function bingo(c, tid, author) {
    var v = village(c.villaggio);
    var chips = [["Villaggio", c.villaggio], ["Rango", c.rango], ["Clan", c.clan], ["Specialità", c.spec], ["Età", c.eta]]
      .filter(function (x) { return x[1]; }).map(function (x) { return "<span><small>" + x[0] + "</small>" + esc(x[1]) + "</span>"; }).join("");
    var grid = ATTR.map(function (a) {
      return '<div class="nd-bg-a nd-bg-' + a[0] + '"><header><span>' + a[3] + "</span><b>" + a[1] + "</b><small>" + a[2] + " · " + c.attr[a[0]] + "</small></header>" +
        a[5].map(function (x) { return '<div class="nd-bg-r"><em>' + x[1] + "</em>" + dotsHTML(c.act[x[0]] || 0, 4) + "</div>"; }).join("") + "</div>";
    }).join("");
    var jt = c.jutsu.length ? c.jutsu.map(function (j) {
      return '<tr><td><span class="nd-rk nd-rk-' + (j.r || "x") + '">' + (j.r || "–") + "</span></td><td><b>" + esc(j.n) + "</b>" + (j.t ? "<small>" + esc(j.t) + "</small>" : "") +
        "</td><td>" + (j.act ? ACT[j.act].n : "–") + '</td><td class="nd-jc nd-jc-' + j.res + '">−' + j.cost + " " + j.res + "</td></tr>";
    }).join("") : '<tr><td colspan="4" class="nd-empty">Nessuna tecnica in elenco.</td></tr>';
    var texts = TEXTS.filter(function (t) { return c.text[t[0]] && c.text[t[0]].join("").trim(); });
    var tabs = texts.length ? '<div class="nd-bg-tx"><nav>' + texts.map(function (t, i) { return '<button type="button" class="' + (i ? "" : "on") + '" data-tx="' + t[0] + '">' + t[1] + "</button>"; }).join("") +
      "</nav>" + texts.map(function (t, i) { return '<div class="nd-bg-tp' + (i ? "" : " on") + '" data-tx="' + t[0] + '">' + paras(c.text[t[0]]) + "</div>"; }).join("") + "</div>" : "";
    var formulaC = num(c.chakra) ? "dalla scheda" : c.base + " rango + " + 2 * c.attr.nin + " Nin" + (num(c.bchakra) ? " + " + num(c.bchakra) + " bonus" : "");
    var formulaS = num(c.stamina) ? "dalla scheda" : c.base + " rango + " + 2 * c.attr.tai + " Tai" + (num(c.bstamina) ? " + " + num(c.bstamina) + " bonus" : "");
    return '<div class="nd-bingo">' +
      '<div class="nd-bg-top"><div class="nd-bg-art">' + portrait(c, "nd-por nd-por-xl") + '<span class="nd-bg-stamp">' + v.k + "</span></div>" +
      '<div class="nd-bg-id"><small class="nd-lab">Libro Bingo /// Registro Ninja /// n. ' + esc(tid || "") + "</small>" +
      "<h2>" + esc(c.nome) + "</h2>" + (c.kanji ? '<span class="nd-bg-kj">' + esc(c.kanji) + "</span>" : "") +
      '<div class="nd-bg-chips">' + chips + "</div>" +
      (c.nindo ? '<blockquote class="nd-bg-nindo"><small>Il mio nindō</small>' + esc(c.nindo.replace(/^["“«]|["”»]$/g, "")) + "</blockquote>" : "") +
      '<div class="nd-bg-pools"><div class="nd-pool c"><b>' + c.maxC + "</b><span>Chakra</span><small>" + formulaC + '</small></div><div class="nd-pool s"><b>' + c.maxS +
      "</b><span>Stamina</span><small>" + formulaS + "</small></div>" + (c.ryo ? '<div class="nd-pool r"><b>' + esc(c.ryo) + "</b><span>Ryō</span><small>nel borsello</small></div>" : "") + "</div></div></div>" +
      '<h3 class="nd-bg-h"><span>技</span>Azioni</h3><div class="nd-bg-grid">' + grid + "</div>" +
      '<h3 class="nd-bg-h"><span>術</span>Jutsu</h3><table class="nd-bg-j"><thead><tr><th>Rango</th><th>Tecnica</th><th>Azione</th><th>Costo</th></tr></thead><tbody>' + jt + "</tbody></table>" +
      '<div class="nd-bg-more">' + [["Natura del chakra", c.natura], ["Kekkei genkai", c.kekkei], ["Prestavolto", c.volto]].filter(function (x) { return x[1] && !/^(nessun[oa]?|-|—)$/i.test(x[1].trim()); })
        .map(function (x) { return "<div><small>" + x[0] + "</small><b>" + esc(x[1]) + "</b></div>"; }).join("") +
      (c.text.equip && c.text.equip.join("").trim() ? '<div class="nd-bg-eq"><small>Equipaggiamento</small>' + paras(c.text.equip) + "</div>" : "") + "</div>" +
      tabs +
      '<footer class="nd-bg-f"><span>Interpretato da <b>' + esc(c.player || author || "") + "</b></span><span>Chakra e stamina si ricaricano all'inizio di ogni giocata</span></footer></div>";
  }
  function bindTabs(root) {
    root.addEventListener("click", function (e) {
      var b = e.target.closest(".nd-bg-tx nav button");
      if (!b) return;
      var box = b.closest(".nd-bg-tx"), k = b.getAttribute("data-tx");
      $$("nav button", box).forEach(function (x) { x.classList.toggle("on", x === b); });
      $$(".nd-bg-tp", box).forEach(function (x) { x.classList.toggle("on", x.getAttribute("data-tx") === k); });
    });
  }

  /* ---------- la giocata: chakra, stamina, tiri e jutsu ---------- */
  var TAG = /\[(tiro|jutsu|resisti|chakra|stamina|ferita|orologio|respiro|pg)(?:[  ]+([^\[\]]*?))?[  ]*\]/gi;
  var POS = { controllata: "Controllata", rischiosa: "Rischiosa", disperata: "Disperata" };
  var EFF = { limitato: "Limitato", standard: "Standard", grande: "Grande" };
  var OUT = { crit: ["Critico", "Successo pieno, e qualcosa in più"], ok: ["Successo", "Ce la fai"], part: ["Parziale", "Ce la fai, ma c'è un prezzo"], fail: ["Fallimento", "Le cose si mettono male"] };

  function Giocata() { this.pg = {}; this.order = []; this.clocks = {}; }
  Giocata.prototype.get = function (c, key, label) {
    if (!this.pg[key]) {
      this.pg[key] = { key: key, c: c, name: c ? c.nome : label, maxC: c ? c.maxC : 0, maxS: c ? c.maxS : 0, ch: c ? c.maxC : 0, st: c ? c.maxS : 0, harm: [], breath: 0, known: !!c };
      this.order.push(key);
    }
    return this.pg[key];
  };
  function spend(p, res, n) {
    var r = { res: res, n: n, def: 0 };
    if (!p.known) return r;
    if (n < 0) {
      if (res === "chakra") p.ch = Math.min(p.maxC, p.ch - n); else p.st = Math.min(p.maxS, p.st - n);
      return r;
    }
    if (res === "chakra") {
      if (n <= p.ch) p.ch -= n;
      else { r.def = n - p.ch; p.ch = 0; p.st = Math.max(0, p.st - 2 * r.def); }
    } else p.st = Math.max(0, p.st - n);
    return r;
  }
  function rollDice(n, rnd) {
    var zero = n <= 0, k = zero ? 2 : Math.min(n, 8), dice = [];
    for (var i = 0; i < k; i++) dice.push(1 + Math.floor(rnd() * 6));
    var best = zero ? Math.min.apply(null, dice) : Math.max.apply(null, dice);
    var six = dice.filter(function (x) { return x === 6; }).length;
    return { dice: dice, best: best, zero: zero, out: !zero && six >= 2 ? "crit" : best === 6 ? "ok" : best >= 4 ? "part" : "fail" };
  }
  var PIPS = { 1: [[50, 50]], 2: [[30, 30], [70, 70]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[30, 26], [70, 26], [30, 50], [70, 50], [30, 74], [70, 74]] };
  function dieSVG(v, hi) {
    return '<svg class="nd-die' + (hi ? " hi" : "") + '" viewBox="0 0 100 100" aria-label="' + v + '"><path d="M18 4h64l14 14v64L82 96H18L4 82V18z"/>' +
      PIPS[v].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8.5"/>'; }).join("") + "</svg>";
  }
  function rollHTML(title, r, meta, extra) {
    var hi = r.dice.indexOf(r.best);
    return '<span class="nd-w nd-roll is-' + r.out + '"><span class="nd-roll-h"><b>' + esc(title) + "</b><small>" + esc(meta) + "</small></span>" +
      '<span class="nd-roll-d">' + r.dice.map(function (v, i) { return dieSVG(v, i === hi); }).join("") + "</span>" +
      '<span class="nd-roll-o"><b>' + OUT[r.out][0] + "</b><small>" + (r.zero ? "nessun pallino: si tiene il più basso" : OUT[r.out][1]) + "</small></span>" + (extra || "") + "</span>";
  }
  function costHTML(res, n, def, note) {
    if (!n) return "";
    var sign = n > 0 ? "−" : "+";
    return '<span class="nd-cost nd-cost-' + res + '">' + sign + Math.abs(n) + " " + res + (def ? ' <em>chakra esaurito: −' + 2 * def + " stamina</em>" : "") + (note ? " <i>" + esc(note) + "</i>" : "") + "</span>";
  }
  function clockHTML(name, v, m) {
    m = Math.max(2, Math.min(12, m || 4)); v = Math.max(0, Math.min(m, v || 0));
    return '<span class="nd-w nd-clock"><span class="nd-clock-f" style="--v:' + (v / m * 100) + '%;--m:' + m + '"></span><span><small>Orologio</small><b>' + esc(name) + "</b><em>" + v + " / " + m + (v >= m ? " · completo" : "") + "</em></span></span>";
  }
  function splitTokens(args) { return String(args || "").replace(/ /g, " ").split(/[\s|]+/).filter(Boolean); }
  function rollOpts(tokens) {
    var o = { pos: "rischiosa", eff: "standard", mod: 0, exp: null, push: false, help: false, act: null, rest: [] };
    tokens.forEach(function (t) {
      var n = norm(t), m;
      if (POS[n]) o.pos = n;
      else if (EFF[n]) o.eff = n;
      else if (/^spint[ao]$|^spingi$/.test(n)) o.push = true;
      else if (n === "aiuto") o.help = true;
      else if ((m = n.match(/^([+-]\d)d?$/))) o.mod += +m[1];
      else if ((m = n.match(/^(\d)d$/))) o.exp = +m[1];
      else if (!o.act && findAct(n)) o.act = findAct(n);
      else o.rest.push(t);
    });
    return o;
  }
  /* applica un tag: restituisce l'HTML del riquadro (o "" per i tag silenziosi) */
  function applyTag(kind, args, ctx) {
    var p = ctx.p, c = ctx.c, rnd = seeded("nd:" + ctx.id + ":" + ctx.i), tk = splitTokens(args), o, r, n, s;
    kind = kind.toLowerCase();
    if (kind === "pg") return '<span class="nd-w nd-pgtag">' + icon("user") + " in scena: <b>" + esc(args || "") + "</b></span>";
    if (kind === "tiro") {
      o = rollOpts(tk);
      n = o.exp != null ? o.exp : c && o.act ? c.act[o.act.k] || 0 : 0;
      n += o.mod + (o.push ? 1 : 0) + (o.help ? 1 : 0);
      r = rollDice(n, rnd);
      s = o.push ? spend(p, o.act ? o.act.res : "chakra", 2) : null;
      return rollHTML("Tiro · " + (o.act ? o.act.n : o.rest.join(" ") || "azione"), r,
        (r.zero ? "0" : r.dice.length) + "d · " + POS[o.pos] + " · effetto " + EFF[o.eff].toLowerCase() + (o.push ? " · spinta" : "") + (o.help ? " · aiuto" : ""),
        s ? costHTML(s.res, 2, s.def, "spinta") : "");
    }
    if (kind === "jutsu") {
      var mods = [], name = tk.slice();
      while (name.length) {
        var last = norm(name[name.length - 1]);
        if (POS[last] || EFF[last] || last === "tiro" || last === "spingi" || /^[edcbas]$/.test(last) || /^\d+$/.test(last) || /^[+-]\dd?$/.test(last) || (name.length > 1 && ACT[last])) mods.unshift(name.pop());
        else break;
      }
      var nm = name.join(" "), key = norm(nm), j = null;
      if (c && key) j = c.jutsu.filter(function (x) { var k2 = norm(x.n); return k2 === key || k2.indexOf(key) >= 0 || key.indexOf(k2) >= 0; })[0] || null;
      var rank = j ? j.r : "", cost = j ? j.cost : 0, act = j && j.act ? ACT[j.act] : null, res = j ? j.res : "chakra", dotr = false;
      o = rollOpts(mods);
      mods.forEach(function (t) { var x = norm(t); if (/^[edcbas]$/.test(x)) { rank = x.toUpperCase(); if (!j || !j.cost) cost = COST[rank]; } if (/^\d+$/.test(x)) cost = +x; if (x === "tiro") dotr = true; });
      if (o.act) act = o.act;
      if (!j && act && act.attr === "tai") res = "stamina";
      if (!cost) cost = COST[rank] || 2;
      s = spend(p, res, cost);
      var card = '<span class="nd-w nd-jt' + (j ? "" : " nd-jt-free") + '"><span class="nd-rk nd-rk-' + (rank || "x") + '">' + (rank || "?") + "</span>" +
        '<span class="nd-jt-n"><small>Jutsu' + (j && j.t ? " · " + esc(j.t) : "") + (act ? " · " + act.n : "") + "</small><b>" + esc(j ? j.n : nm || "Tecnica") + "</b></span>" + costHTML(s.res, cost, s.def) + "</span>";
      if (dotr) {
        n = o.exp != null ? o.exp : c && act ? c.act[act.k] || 0 : 0;
        n += o.mod + (o.push ? 1 : 0);
        r = rollDice(n, rnd);
        var ps = o.push ? spend(p, act ? act.res : "chakra", 2) : null;
        card += rollHTML("Tiro · " + (act ? act.n : "jutsu"), r, (r.zero ? "0" : r.dice.length) + "d · " + POS[o.pos] + " · effetto " + EFF[o.eff].toLowerCase(), ps ? costHTML(ps.res, 2, ps.def, "spinta") : "");
      }
      return card;
    }
    if (kind === "resisti") {
      var w = norm(tk[0] || "tai"), at = /^(gen|mente)/.test(w) ? "gen" : /^(nin|chakra)/.test(w) ? "nin" : "tai";
      var A = ATTR.filter(function (a) { return a[0] === at; })[0];
      n = c ? c.attr[at] : 0;
      r = rollDice(n, rnd);
      var cst = r.out === "crit" ? -1 : 6 - r.best;
      s = spend(p, A[4], cst);
      return rollHTML("Resistenza · " + A[1] + " (" + A[2] + ")", r, (r.zero ? "0" : r.dice.length) + "d", cst ? costHTML(s.res, cst, s.def, cst < 0 ? "critico: recuperi" : "per resistere") : '<span class="nd-cost">nessun costo</span>');
    }
    if (kind === "chakra" || kind === "stamina") {
      var m = String(args || "").match(/([+\-−]?)\s*(\d+)\s*(.*)$/);
      if (!m) return "";
      n = +m[2] * (m[1] === "+" ? -1 : 1);
      s = spend(p, kind, n);
      return '<span class="nd-w nd-adj">' + costHTML(kind, n, s.def, m[3].trim()) + "</span>";
    }
    if (kind === "respiro") {
      if (p.breath) return '<span class="nd-w nd-adj"><span class="nd-cost">respiro già usato in questa giocata</span></span>';
      p.breath = 1;
      spend(p, "stamina", -3);
      return '<span class="nd-w nd-adj">' + costHTML("stamina", -3, 0, "respiro") + "</span>";
    }
    if (kind === "ferita") {
      var lv = Math.max(1, Math.min(3, num(tk[0]) || 1)), txt = tk.slice(/^\d$/.test(tk[0] || "") ? 1 : 0).join(" ");
      p.harm.push({ l: lv, t: txt });
      return '<span class="nd-w nd-harm nd-harm-' + lv + '"><b>Ferita ' + ["", "lieve", "seria", "grave"][lv] + "</b>" + (txt ? "<span>" + esc(txt) + "</span>" : "") + "<small>" + ["", "effetto ridotto", "−1d alle azioni", "fuori scena senza cure"][lv] + "</small></span>";
    }
    if (kind === "orologio") {
      var mm = String(args || "").match(/^(.*?)\s*(\d+)\s*\/\s*(\d+)\s*$/);
      if (!mm) return "";
      ctx.g.clocks[mm[1].trim() || "Orologio"] = { v: +mm[2], m: +mm[3] };
      return clockHTML(mm[1].trim() || "Orologio", +mm[2], +mm[3]);
    }
    return "";
  }
  /* legge i tag di un messaggio: dal vivo (riquadri nel testo) o in silenzio (pagine precedenti) */
  function runPost(post, g, live) {
    var key = post.c ? "s" + post.c.tid : "u" + (post.uid || norm(post.nick));
    var p = g.get(post.c, key, post.nick);
    post.p = p;
    post.before = { ch: p.ch, st: p.st };
    var ctx = { p: p, c: post.c, id: post.id, i: 0, g: g };
    if (!post.td) return;
    if (!live) {
      var t = post.td.textContent, m;
      TAG.lastIndex = 0;
      while ((m = TAG.exec(t))) { applyTag(m[1], m[2], ctx); ctx.i++; }
    } else {
      var walker = d.createTreeWalker(post.td, NodeFilter.SHOW_TEXT, null), nodes = [], n;
      while ((n = walker.nextNode())) if (/\[(tiro|jutsu|resisti|chakra|stamina|ferita|orologio|respiro|pg)\b/i.test(n.nodeValue)) nodes.push(n);
      nodes.forEach(function (node) {
        var html = esc(node.nodeValue).replace(TAG, function (all, k, a) {
          var raw = String(a || "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
          var out = applyTag(k, raw, ctx);
          ctx.i++;
          return out;
        });
        var span = d.createElement("span");
        span.innerHTML = html;
        node.replaceWith.apply(node, Array.prototype.slice.call(span.childNodes));
      });
    }
    post.after = { ch: p.ch, st: p.st };
  }
  function barHTML(lab, v, max, cls, before) {
    if (!max) return "";
    var pct = Math.max(0, Math.min(100, (v / max) * 100));
    var lost = before != null && before > v ? Math.min(100 - pct, ((before - v) / max) * 100) : 0;
    return '<div class="nd-bar nd-bar-' + cls + '"><span>' + lab + "</span><b>" + v + "<small>/" + max + "</small></b><i><em style=\"width:" + pct + '%"></em>' +
      (lost ? '<u style="left:' + pct + "%;width:" + lost + '%"></u>' : "") + "</i></div>";
  }
  function harmHTML(p) {
    if (!p.harm.length) return "";
    return '<div class="nd-pc-harm">' + p.harm.map(function (h) { return '<span class="nd-harm-' + h.l + '">' + esc(h.t || ["", "lieve", "seria", "grave"][h.l]) + "</span>"; }).join("") + "</div>";
  }

  /* ---------- pagina della discussione ---------- */
  function topicSection() {
    var a = $$('ul.nav a[href*="f="]');
    return a.length ? param("f", a[a.length - 1].getAttribute("href")) : "";
  }
  function readPost(li) {
    var nk = $(".nick a", li), m = li.className.match(/box_m(\d+)/), av = $(".details .avatar img", li);
    return {
      li: li, id: (li.id.match(/\d+/) || [""])[0], td: postBody(li), uid: m ? m[1] : "",
      nick: nk ? nk.textContent.trim() : "", userHref: nk ? nk.getAttribute("href") : "",
      avatar: av ? av.getAttribute("src") : "", group: (($(".u_group dd", li) || {}).textContent || "").trim(),
      posts: (($(".u_posts dd", li) || {}).textContent || "").trim(),
      when: (($(".when", li) || {}).textContent || "").replace(/Inviato il/i, "").trim(), tools: $(".mini_buttons.rt", li)
    };
  }
  function cardShell(post, cls, html) {
    var w = el("div", "nd-pc " + cls, html);
    var tb = $(".nd-pc-tools", w);
    if (tb && post.tools) tb.appendChild(post.tools);
    var tbl = $(":scope > table", post.li);
    post.li.insertBefore(w, tbl);
    post.li.classList.add("nd-post");
    return w;
  }
  function accountCard(post) {
    cardShell(post, "nd-pc-acc",
      '<a class="nd-pc-av" href="' + esc(post.userHref) + '">' + (post.avatar ? '<img src="' + esc(post.avatar) + '" alt="">' : "<b>" + esc(post.nick.charAt(0)) + "</b>") + "</a>" +
      '<div class="nd-pc-d"><a class="nd-pc-nk" href="' + esc(post.userHref) + '">' + esc(post.nick) + "</a><span class=\"nd-tags\"><em>" + esc(post.group || "Utente") + "</em><em>" + esc(post.posts || "0") + " messaggi</em><em>" + esc(post.when) + "</em></span></div>" +
      '<div class="nd-pc-tools"></div>');
  }
  function slimCard(post, what) {
    cardShell(post, "nd-pc-slim", '<span class="nd-lab">' + esc(what || "Scritto da") + ' <a href="' + esc(post.userHref) + '">' + esc(post.nick) + "</a> /// " + esc(post.when) + '</span><div class="nd-pc-tools"></div>');
  }
  function gameCard(post) {
    var c = post.c, p = post.p, v = village(c ? c.villaggio : "");
    var meta = c ? [["Clan", c.clan], ["Natura", c.natura], ["Specialità", c.spec]].filter(function (x) { return x[1]; }).map(function (x) { return "<span><small>" + x[0] + "</small>" + esc(x[1]) + "</span>"; }).join("") : "";
    var w = cardShell(post, "nd-pc-game",
      '<a class="nd-pc-art" href="' + (c ? "/?t=" + c.tid : esc(post.userHref)) + '">' + (c ? portrait(c, "nd-por nd-por-pc") : '<span class="nd-por nd-por-pc nd-por-k"><b>' + esc(post.nick.charAt(0)) + "</b>" + spiral(4) + "</span>") +
      '<span class="nd-pc-n"><b>' + esc(c ? c.nome : post.nick) + "</b><small>" + esc(c ? [c.rango, c.villaggio].filter(Boolean).join(" · ") : "nessuna scheda approvata") + "</small></span></a>" +
      '<div class="nd-pc-d"><div class="nd-pc-meta">' + meta + "</div>" +
      '<div class="nd-pc-bars">' + (c ? barHTML("Chakra", post.after.ch, p.maxC, "c", post.before.ch) + barHTML("Stamina", post.after.st, p.maxS, "s", post.before.st) : '<p class="nd-pc-no">Chakra e stamina compaiono quando la scheda è approvata.</p>') + harmHTML(p) + "</div>" +
      '<div class="nd-pc-f"><span>interpretato da <a href="' + esc(post.userHref) + '">' + esc(post.nick) + "</a></span><span>" + esc(post.when) + '</span><div class="nd-pc-tools"></div></div></div>' +
      '<span class="nd-pc-k" aria-hidden="true">' + v.k + "</span>");
    return w;
  }
  function charOf(post, reg) {
    var list = reg.byUser[post.uid] || reg.byNick[norm(post.nick)] || [];
    var m = ((post.td && post.td.textContent) || "").match(/\[pg[  ]+([^\]]+)\]/i), pick = null;
    if (m) {
      var n = norm(m[1]);
      pick = list.filter(function (x) { var t = norm(x.title); return t === n || t.indexOf(n) >= 0 || n.indexOf(t) >= 0; })[0] || null;
    }
    if (!pick) pick = list[0];
    return pick ? sheet(pick.tid) : Promise.resolve(null);
  }
  function prevPages(st) {
    var tid = param("t"), steps = $$('a[href*="st="]').map(function (a) { return +param("st", a.getAttribute("href")); }).filter(function (x) { return x > 0; });
    steps.push(st);
    var step = Math.min.apply(null, steps), list = [];
    for (var x = 0; x < st; x += step) list.push(x);
    return Promise.all(list.map(function (s) { return getDoc("/?t=" + tid + "&st=" + s).catch(function () { return null; }); }));
  }
  function statePanel(t, g) {
    var list = g.order.map(function (k) { return g.pg[k]; }).filter(function (p) { return p.known; });
    var clocks = Object.keys(g.clocks);
    if (!list.length && !clocks.length) return;
    var box = el("section", "nd-gs", '<header><span class="nd-gs-k">戦</span><b>Stato della giocata</b><small>Chakra e stamina partono pieni a inizio discussione e scendono con i tag dei messaggi.</small></header>' +
      '<div class="nd-gs-l">' + list.map(function (p) {
        return '<a class="nd-gs-p" href="/?t=' + p.c.tid + '">' + portrait(p.c, "nd-por nd-por-s") + '<div><b>' + esc(p.name) + "</b>" + barHTML("Chakra", p.ch, p.maxC, "c") + barHTML("Stamina", p.st, p.maxS, "s") + harmHTML(p) + "</div></a>";
      }).join("") + "</div>" + (clocks.length ? '<div class="nd-gs-c">' + clocks.map(function (k) { return clockHTML(k, g.clocks[k].v, g.clocks[k].m); }).join("") + "</div>" : ""));
    var hd = $(".nd-th", t);
    t.insertBefore(box, hd ? hd.nextSibling : t.firstChild);
  }
  function topicHead(t, sec) {
    var h1 = $(".mback_center h1", t) || $(".mtitle h1", t);
    var title = h1 ? h1.textContent.trim() : d.title;
    var ds = $(".mback_center .desc, .mtitle .desc, .mback_center h2", t);
    var s = SEC[sec], z = GAME[sec], bc = ["Nindō"];
    if (catOf(sec)) bc.push(catOf(sec));
    if (s) bc.push(s.n);
    var hd = el("header", "nd-th", duo(img(s ? s.img : "hero"), z ? z.tint : "o", "nd-th-img") +
      '<div class="nd-th-t"><small class="nd-lab">' + bc.map(esc).join(" /// ") + "</small><h1>" + esc(title) + "</h1>" + (ds && ds.textContent.trim() ? "<p>" + esc(ds.textContent.trim()) + "</p>" : "") + "</div>" +
      '<span class="nd-th-k" aria-hidden="true">' + (s ? s.k : "忍") + "</span>");
    t.insertBefore(hd, t.firstChild);
  }
  /* il BBCode e' spento sul server: lo convertiamo noi (solo link http/https, niente attributi liberi) */
  function safeUrl(u) { u = String(u || "").trim().replace(/&amp;/g, "&"); return /^https?:\/\/[^\s"'<>]+$/i.test(u) ? u.replace(/&/g, "&amp;") : ""; }
  function bbHTML(h) {
    h = h.replace(/\[code\]([\s\S]*?)\[\/code\]/gi, function (m, c) {
      return '<pre class="nd-pre">' + c.replace(/<br\s*\/?>\n?/gi, "\n").replace(/^\s+|\s+$/g, "") + "</pre>";
    });
    var simple = { b: "b", i: "i", u: "u", s: "s" };
    for (var k in simple) h = h.replace(new RegExp("\\[" + k + "\\]([\\s\\S]*?)\\[\\/" + k + "\\]", "gi"), "<" + simple[k] + ">$1</" + simple[k] + ">");
    h = h.replace(/\[url=([^\]]+)\]([\s\S]*?)\[\/url\]/gi, function (m, u, t) { u = safeUrl(u); return u ? '<a href="' + u + '" target="_blank" rel="noopener">' + t + "</a>" : t; });
    h = h.replace(/\[url\]([^\[]+)\[\/url\]/gi, function (m, u) { var s2 = safeUrl(u); return s2 ? '<a href="' + s2 + '" target="_blank" rel="noopener">' + u + "</a>" : u; });
    h = h.replace(/\[img\]([^\[]+)\[\/img\]/gi, function (m, u) { u = safeUrl(u); return u ? '<img src="' + u + '" alt="" loading="lazy">' : ""; });
    h = h.replace(/\[color=(#?[a-z0-9]{3,20})\]([\s\S]*?)\[\/color\]/gi, '<span style="color:$1">$2</span>');
    h = h.replace(/\[center\]([\s\S]*?)\[\/center\]/gi, '<div style="text-align:center">$1</div>');
    h = h.replace(/\[quote(?:=([^\]]{1,40}))?\]([\s\S]*?)\[\/quote\]/gi, function (m, w, t) { return '<blockquote class="nd-bq">' + (w ? "<cite>" + w + "</cite>" : "") + t + "</blockquote>"; });
    return h;
  }
  function bbPost(td) {
    if (td && /\[\/(b|i|u|s|url|img|color|center|quote|code)\]/i.test(td.innerHTML)) td.innerHTML = bbHTML(td.innerHTML);
  }
  function addCopy(root) {
    $$(".nd-pre", root).forEach(function (pre) {
      if (pre.previousElementSibling && pre.previousElementSibling.classList.contains("nd-copy")) return;
      var b = el("button", "nd-copy nd-btn", icon("scroll") + " Copia");
      b.type = "button";
      b.onclick = function () {
        var done = function () { b.innerHTML = icon("seal") + " Copiato"; setTimeout(function () { b.innerHTML = icon("scroll") + " Copia"; }, 1600); };
        if (navigator.clipboard) navigator.clipboard.writeText(pre.textContent).then(done, function () {}); else { var r = d.createRange(); r.selectNodeContents(pre); getSelection().removeAllRanges(); getSelection().addRange(r); }
      };
      pre.parentNode.insertBefore(b, pre);
    });
  }
  function unent(s) { var t = d.createElement("textarea"); t.innerHTML = s; return t.value; }
  /* il Manuale: righe con ## e ### diventano capitoli, | tabelle, - elenchi, > riquadri */
  function renderDoc(td) {
    if (!td) return;
    var lines = [], cur = "";
    Array.prototype.slice.call(td.childNodes).forEach(function (n) {
      if (n.nodeType === 1 && n.tagName === "BR") { lines.push(cur); cur = ""; return; }
      if (n.nodeType === 1 && /^(DIV|TABLE|BLOCKQUOTE|UL|OL|PRE|IFRAME)$/.test(n.tagName)) { lines.push(cur); cur = ""; lines.push({ block: n.outerHTML }); return; }
      cur += n.nodeType === 3 ? esc(n.nodeValue) : n.nodeType === 1 ? n.outerHTML : "";
    });
    lines.push(cur);
    var out = [], para = [], list = null, table = null, toc = [];
    function flush() {
      if (para.length) { out.push("<p>" + para.join(" ") + "</p>"); para = []; }
      if (list) { out.push('<ul class="nd-ul">' + list.join("") + "</ul>"); list = null; }
      if (table) {
        out.push('<div class="nd-tw"><table class="nd-tab">' + table.map(function (r, i) { return "<tr>" + r.map(function (c) { return i ? "<td>" + c + "</td>" : "<th>" + c + "</th>"; }).join("") + "</tr>"; }).join("") + "</table></div>");
        table = null;
      }
    }
    lines.forEach(function (raw) {
      if (raw && raw.block) { flush(); out.push(raw.block); return; }
      var line = String(raw).replace(/^(\s|&nbsp;)+/, "").trim(), txt = unent(line.replace(/<[^>]+>/g, "")).replace(/\u00a0/g, " ").trim(), m;
      if (!txt && !/<img/i.test(line)) { flush(); return; }
      if ((m = txt.match(/^##(?!#)\s*(.+)$/))) {
        flush();
        var id = "nd-c" + toc.length;
        toc.push([id, unent(m[1])]);
        out.push('<h2 class="nd-h2" id="' + id + '"><span>' + KNUM[toc.length - 1] + "</span>" + line.replace(/^(<[^>]+>)*##\s*/, "$1") + "</h2>");
        return;
      }
      if ((m = txt.match(/^###\s*(.+)$/))) { flush(); out.push('<h3 class="nd-h3">' + line.replace(/^(<[^>]+>)*###\s*/, "$1") + "</h3>"); return; }
      if (/^-{3,}$/.test(txt)) { flush(); out.push('<hr class="nd-hr">'); return; }
      if (/^>\s*/.test(txt)) { flush(); out.push('<div class="nd-call">' + line.replace(/^((?:<[^>]+>)*)(?:&gt;|>)\s*/, "$1") + "</div>"); return; }
      if (/^\|.*\|$/.test(txt)) {
        if (para.length || list) { var tb = table; table = null; flush(); table = tb; }
        var cells = line.replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|").map(function (s) { return s.trim(); });
        if (cells.every(function (c) { return /^:?-{2,}:?$/.test(c.replace(/<[^>]+>/g, "")); })) return;
        (table = table || []).push(cells);
        return;
      }
      if ((m = txt.match(/^[-•]\s+(.+)$/))) {
        if (para.length || table) { var ls = list; list = null; flush(); list = ls; }
        (list = list || []).push("<li>" + line.replace(/^(<[^>]+>)*[-•]\s+/, "$1") + "</li>");
        return;
      }
      if (list || table) flush();
      para.push(line);
    });
    flush();
    td.innerHTML = (toc.length > 1 ? '<nav class="nd-toc"><small class="nd-lab">Indice del capitolo</small>' + toc.map(function (x, i) { return '<a href="#' + x[0] + '"><span>' + KNUM[i] + "</span>" + esc(x[1]) + "</a>"; }).join("") + "</nav>" : "") +
      '<div class="nd-doc">' + out.join("") + "</div>";
    td.classList.add("nd-doctd");
  }
  function topicPage() {
    var t = $(".topic");
    if (!t) return;
    var sec = topicSection(), st = +param("st") || 0;
    H.classList.add("nd-p-topic");
    H.setAttribute("data-nd-sec", sec);
    topicHead(t, sec);
    var posts = $$("ol.List > li.post", t).map(readPost);
    posts.forEach(function (p) { try { bbPost(p.td); } catch (e) {} });
    if (sec === S.manuale) {
      H.classList.add("nd-manual");
      posts.forEach(function (p) { renderDoc(p.td); addCopy(p.td); slimCard(p, "Capitolo di"); });
      return;
    }
    posts.forEach(function (p) { addCopy(p.td); });
    if ((sec === S.approvate || sec === S.revisione) && posts.length) {
      H.classList.add("nd-sheetpage");
      posts.forEach(function (p, i) {
        if (i === 0 && st === 0) {
          var h1 = $(".mback_center h1", t) || $(".mtitle h1", t);
          var c = parseSheet(p.td, h1 ? h1.textContent.trim() : "");
          c.tid = param("t");
          if (sec === S.approvate) store.set("sh:" + c.tid, c);
          var raw = el("div", "nd-raw");
          raw.hidden = true;
          while (p.td.firstChild) raw.appendChild(p.td.firstChild);
          p.td.innerHTML = bingo(c, c.tid, p.nick);
          p.td.appendChild(raw);
          bindTabs(p.td);
          p.li.classList.add("nd-post-sheet");
          slimCard(p, sec === S.approvate ? "Scheda approvata · registrata da" : "Scheda in revisione · scritta da");
        } else accountCard(p);
      });
      return;
    }
    if (!isGame(sec)) { posts.forEach(accountCard); return; }
    H.classList.add("nd-game");
    gameTopic(t, posts, st, sec);
  }
  function gameTopic(t, posts, st, sec) {
    var g = new Giocata();
    t.classList.add("nd-loading");
    registry().then(function (reg) {
      return (st > 0 ? prevPages(st) : Promise.resolve([])).then(function (docs) {
        var older = [];
        docs.forEach(function (doc) { if (doc) $$("li.post", doc).forEach(function (li) { older.push(readPost(li)); }); });
        var everyone = older.concat(posts);
        return Promise.all(everyone.map(function (p) { return charOf(p, reg).then(function (c) { p.c = c; }); })).then(function () {
          older.forEach(function (p) { runPost(p, g, false); });
          posts.forEach(function (p) { runPost(p, g, true); gameCard(p); });
        });
      });
    }).catch(function (e) {
      if (W.console) console.warn("Nindō:", e);
      posts.forEach(function (p) { if (!p.li.classList.contains("nd-post")) accountCard(p); });
    }).then(function () {
      t.classList.remove("nd-loading");
      statePanel(t, g);
      toolbox(g);
    });
  }

  /* ---------- la borsa ninja: i tag a portata di clic sopra la risposta ---------- */
  function insertAt(ta, text) {
    var s = ta.selectionStart != null ? ta.selectionStart : ta.value.length, e = ta.selectionEnd != null ? ta.selectionEnd : s;
    var before = ta.value.slice(0, s), pre = before && !/\s$/.test(before) ? " " : "";
    ta.value = before + pre + text + ta.value.slice(e);
    ta.focus();
    ta.selectionStart = ta.selectionEnd = s + pre.length + text.length;
    ta.dispatchEvent(new Event("input", { bubbles: true }));
  }
  function toolbox(g) {
    var ta = $('form[name=REPLIER] textarea[name=Post]') || $("textarea[name=Post]");
    var u = me();
    if (!ta || !u || $(".nd-tb")) return;
    var box = el("div", "nd-tb", '<header class="nd-tb-h"><span class="nd-tb-k">袋</span><b>Borsa ninja</b><small class="nd-tb-s">Apro il Registro…</small>' +
      (T.sistema ? '<a href="/?t=' + T.sistema + '#nd-c3" target="_blank" rel="noopener">' + icon("book") + " Come funziona</a>" : "") + '</header><div class="nd-tb-b"></div>');
    ta.parentNode.insertBefore(box, ta);
    var opt = { pos: "rischiosa", eff: "standard", push: false, jroll: true }, list = [], cur = null;
    var body = $(".nd-tb-b", box), sum = $(".nd-tb-s", box);
    function seg(k, vals) {
      return '<div class="nd-tb-seg" data-k="' + k + '">' + Object.keys(vals).map(function (v) { return '<button type="button" data-v="' + v + '"' + (opt[k] === v ? ' class="on"' : "") + ">" + vals[v] + "</button>"; }).join("") + "</div>";
    }
    function render() {
      var p = g && cur ? g.pg["s" + cur.tid] : null;
      sum.textContent = cur ? cur.nome + ": " + (p ? p.ch : cur.maxC) + "/" + cur.maxC + " chakra · " + (p ? p.st : cur.maxS) + "/" + cur.maxS + " stamina" + (p ? "" : " (pieni: non hai ancora scritto qui)")
        : "Nessuna scheda approvata: per i tiri scrivi tu i dadi, per esempio 2d.";
      body.innerHTML =
        (list.length > 1 ? '<label class="nd-tb-pg">Personaggio <select>' + list.map(function (x, i) { return '<option value="' + i + '"' + (x === cur ? " selected" : "") + ">" + esc(x.nome) + "</option>"; }).join("") + "</select></label>" : "") +
        '<div class="nd-tb-opts">' + seg("pos", POS) + seg("eff", EFF) + '<label class="nd-tb-ck"><input type="checkbox" data-k="push"' + (opt.push ? " checked" : "") + "> Spingi (+1d, costa 2)</label></div>" +
        '<div class="nd-tb-g"><h4>' + icon("dice") + " Tiro</h4><div class=\"nd-tb-cols\">" + ATTR.map(function (a) {
          return '<div class="nd-tb-col"><small>' + a[3] + " " + a[1] + "</small>" + a[5].map(function (x) {
            return '<button type="button" data-roll="' + x[1] + '"><span>' + x[1] + "</span>" + (cur ? dotsHTML(cur.act[x[0]] || 0, 4) : "") + "</button>";
          }).join("") + "</div>";
        }).join("") + "</div></div>" +
        (cur && cur.jutsu.length ? '<div class="nd-tb-g"><h4>' + icon("scroll") + ' Jutsu <label class="nd-tb-ck"><input type="checkbox" data-k="jroll"' + (opt.jroll ? " checked" : "") + '> con tiro</label></h4><div class="nd-tb-js">' +
          cur.jutsu.map(function (j, i) { return '<button type="button" data-j="' + i + '"><span class="nd-rk nd-rk-' + (j.r || "x") + '">' + (j.r || "?") + "</span><b>" + esc(j.n) + "</b><em>−" + j.cost + " " + j.res + "</em></button>"; }).join("") + "</div></div>" : "") +
        '<div class="nd-tb-g nd-tb-q"><h4>' + icon("bolt") + " Altro</h4><div>" +
        [["[resisti Tai]", "Resisti · Tai"], ["[resisti Gen]", "Resisti · Gen"], ["[resisti Nin]", "Resisti · Nin"], ["[respiro]", "Respiro +3"], ["[chakra -1]", "Chakra −1"], ["[stamina -1]", "Stamina −1"],
          ["[ferita 1 descrizione]", "Ferita"], ["[orologio Nome 0/4]", "Orologio"]].concat(cur ? [["[pg " + cur.nome + "]", "In scena: " + cur.nome.split(" ")[0]]] : [])
          .map(function (x) { return '<button type="button" data-ins="' + esc(x[0]) + '">' + esc(x[1]) + "</button>"; }).join("") + "</div></div>";
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      e.preventDefault();
      var sg = b.closest(".nd-tb-seg");
      if (sg) { opt[sg.getAttribute("data-k")] = b.getAttribute("data-v"); render(); return; }
      var tail = " " + opt.pos + " " + opt.eff + (opt.push ? " spingi" : "");
      if (b.hasAttribute("data-roll")) return insertAt(ta, "[tiro " + b.getAttribute("data-roll") + (cur ? "" : " 2d") + tail + "]");
      if (b.hasAttribute("data-j")) { var j = cur.jutsu[+b.getAttribute("data-j")]; return insertAt(ta, "[jutsu " + j.n + (opt.jroll ? " tiro" + tail : "") + "]"); }
      if (b.hasAttribute("data-ins")) return insertAt(ta, b.getAttribute("data-ins"));
    });
    box.addEventListener("change", function (e) {
      var k = e.target.getAttribute("data-k");
      if (k) { opt[k] = e.target.checked; return; }
      if (e.target.tagName === "SELECT") { cur = list[+e.target.value]; render(); }
    });
    registry().then(function (reg) {
      var mine = reg.byUser[u.id] || [];
      return Promise.all(mine.map(function (x) { return sheet(x.tid); }));
    }).then(function (ls) { list = (ls || []).filter(Boolean); cur = list[0] || null; render(); })
      .catch(function () { render(); });
  }

  /* ---------- avvio ---------- */
  function svgDefs() {
    if ($("#nd-defs")) return;
    var s = el("div", "", '<svg id="nd-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
      '<pattern id="nd-dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1"/></pattern></defs></svg>');
    d.body.appendChild(s.firstChild);
  }
  function start() {
    if (!d.body || H.classList.contains("nd-locked")) return;
    H.classList.add("nd-on");
    try { frame(); } catch (e) { if (W.console) console.warn("Nindō frame", e); }
    svgDefs();
    $$(".big_list > li[id^=f]").forEach(function (li) { var s = SEC[li.id.slice(1)], a = $(".aa", li); if (s && a) a.setAttribute("data-k", s.k); });
    var run = [homePage, forumPage, topicPage];
    if (/[?&]act=Post/i.test(location.search) && isGame(param("f"))) run.push(function () { toolbox(null); });
    run.forEach(function (fn) { try { fn(); } catch (e) { if (W.console) console.warn("Nindō", e); } });
    H.classList.add("nd-ready");
  }
  ND.registry = registry;
  ND.sheet = sheet;
  ND.refresh = function () { store.wipe("sh:"); store.del("reg"); location.reload(); };
  ready(start);
})();
