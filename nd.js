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
  var DIR = SRC ? SRC.replace(/[^\/]*$/, "") : "";
  var IMGB = DIR + "img/";
  /* il forum vive su un solo indirizzo: messenger e pannello utente stanno su msg.forumfree.it */
  var HOST = "fantasymedievaleprove.forumfree.it";
  var OFF = location.hostname !== HOST;
  var BASE = OFF ? "https://" + HOST : "";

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
    if (OFF) return Promise.reject(new Error("fuori dal forum"));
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

  /* i dati del compendio (jutsu, clan, premi, mercato...) si caricano solo quando servono */
  var dataP = null;
  function loadData() {
    if (W.ND_DATA) return Promise.resolve(W.ND_DATA);
    if (dataP) return dataP;
    dataP = new Promise(function (res, rej) {
      var s = d.createElement("script");
      s.src = DIR + "nd-data.js";
      s.async = true;
      s.onload = function () { W.ND_DATA ? res(W.ND_DATA) : rej(new Error("dati assenti")); };
      s.onerror = function () { dataP = null; rej(new Error("nd-data.js non raggiungibile")); };
      d.head.appendChild(s);
    });
    return dataP;
  }
  /* la finestra a comparsa, una sola per tutto il forum */
  function modal(html, cls) {
    closeModal();
    var m = el("div", "nd-modal" + (cls ? " " + cls : ""), '<div class="nd-modal-bg" data-nd-mx></div><div class="nd-modal-box" role="dialog" aria-modal="true">' + html + "</div>");
    m.id = "nd-modal";
    d.body.appendChild(m);
    H.classList.add("nd-modal-open");
    requestAnimationFrame(function () { m.classList.add("on"); });
    var f = m.querySelector("input,button:not([data-nd-mx]),a");
    if (f && f.focus) try { f.focus({ preventScroll: true }); } catch (e) {}
    return m;
  }
  function closeModal() {
    var m = d.getElementById("nd-modal");
    if (m) m.remove();
    H.classList.remove("nd-modal-open");
  }
  d.addEventListener("click", function (e) { if (e.target.closest("[data-nd-mx]")) { e.preventDefault(); closeModal(); } });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });
  function ryo(n) { return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " ryō"; }
  /* la pagina che stai guardando */
  function isHome() {
    return (location.pathname === "/" || location.pathname === "/index.html") && !/[?&](f|t|act|c|MID|CODE)=/i.test(location.search);
  }

  /* ---------- configurazione ---------- */
  var S = {
    bollettino: "65116530", portale: "65116531", manuale: "65116532", alleanze: "65123681",
    registro: "65123682", approvate: "65123683", revisione: "65123684", prestavolti: "65123685",
    legami: "65123686", banco: "65123687", missioni: "65123688",
    flashback: "65123709", au: "65123710", archivio: "65123711", chiacchiere: "65123712", giochi: "65123713",
    codex: "65123953", ricercati: "65123954", grafica: "65123977"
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
    [S.codex, "Archivio del Ninja", "典", "codex", "Jutsu, clan, premi, mercato"],
    [S.alleanze, "Alleanze", "盟", "alleanze", "Forum amici e banner"],
    [S.registro, "Registro Ninja", "録", "registro", "Un nindō per ogni ninja"],
    [S.approvate, "Schede approvate", "印", "archivio", "Con il timbro dello staff"],
    [S.revisione, "Schede in revisione", "審", "stazione", "In attesa del timbro"],
    [S.prestavolti, "Prestavolti", "顔", "prestavolti", "Un volto per ogni ninja"],
    [S.legami, "Legami", "絆", "legami", "Squadre, maestri, rivali"],
    [S.banco, "Banco dei Ryō", "両", "banco", "Acquisti e inventario"],
    [S.missioni, "Ufficio Missioni", "任", "missioni", "Richieste e rapporti"],
    [S.ricercati, "Ricercati", "賞", "ricercati", "Il Libro Bingo dei nukenin"],
    ["65123689", "Konohagakure", "木", "konoha", "Il Villaggio della Foglia"],
    ["65123690", "Campi d'addestramento", "修", "campi", "Tronchi, kunai e lividi"],
    ["65123691", "Foreste del Fuoco", "森", "bosco", "Fiumi, avamposti, confini"],
    ["65123955", "Foresta della Morte", "死", "fmorte", "Alberi giganti e bestie enormi"],
    ["65123956", "Capitale del Fuoco", "都", "capfuoco", "Il daimyō, la seta, il Tempio"],
    ["65123957", "Valle dell'Epilogo", "終", "epilogo", "Due statue, una cascata"],
    ["65123692", "Sunagakure", "砂", "suna", "Il Villaggio della Sabbia"],
    ["65123693", "Il Mare di Dune", "漠", "dune", "Tempeste e carovane"],
    ["65123694", "Oasi e rovine", "跡", "oasi", "Pozzi e città morte"],
    ["65123958", "Capitale del Vento", "宮", "capvento", "Fontane in mezzo al deserto"],
    ["65123959", "Rotte carovaniere", "隊", "carovane", "Pozzi segreti e predoni"],
    ["65123960", "Le Gole Rosse", "峡", "golerosse", "Canyon e contrabbandieri"],
    ["65123695", "Kirigakure", "霧", "kiri", "Il Villaggio della Nebbia"],
    ["65123696", "L'Arcipelago", "島", "arcipelago", "Isole e scogliere"],
    ["65123697", "Porti nella nebbia", "港", "porto", "Moli e contrabbandieri"],
    ["65123961", "Capitale dell'Acqua", "城", "capacqua", "Canali e diplomatici"],
    ["65123962", "Paludi della Nebbia", "沼", "paludi", "Palafitte e vecchi clan"],
    ["65123963", "Cimitero delle Spade", "墓", "spade", "Dove riposano le lame"],
    ["65123698", "Kumogakure", "雲", "kumo", "Il Villaggio della Nuvola"],
    ["65123699", "Picchi e cascate", "峰", "colline", "Pareti a strapiombo"],
    ["65123700", "Valle del Tuono", "雷", "tuono", "Tempeste perenni"],
    ["65123964", "Capitale del Fulmine", "塔", "capfulmine", "Torri e ponti sospesi"],
    ["65123965", "Isola Genbu", "亀", "genbu", "L'isola che si muove"],
    ["65123966", "Cascata della Verità", "真", "verita", "Davanti all'acqua, se stessi"],
    ["65123701", "Iwagakure", "岩", "iwa", "Il Villaggio della Roccia"],
    ["65123702", "Gole e miniere", "坑", "gole", "Canyon e gallerie"],
    ["65123703", "Rovine di pietra", "墟", "rovine", "Fortezze dimenticate"],
    ["65123967", "Capitale della Terra", "砦", "capterra", "Basalto, forge, debiti"],
    ["65123968", "Altopiano dei Megaliti", "石", "megaliti", "Pietre antiche e vento"],
    ["65123969", "Passi di confine", "関", "passi", "Valichi innevati"],
    ["65123704", "Uzushiogakure", "渦", "uzu", "Il Villaggio dei Vortici"],
    ["65123705", "Il Mare dei Vortici", "潮", "mare", "Gorghi e relitti"],
    ["65123970", "Il Cantiere dei Sigilli", "築", "cantiere", "Uzushio rinasce"],
    ["65123971", "La Torre del Consiglio", "議", "torre", "Sette seggi, nessuna fiducia"],
    ["65123972", "Isola della Memoria", "憶", "memoria", "Il cimitero degli Uzumaki"],
    ["65123973", "Il Molo antico", "埠", "molo", "Il sigillo sotto la marea"],
    ["65123706", "Amegakure", "雨", "ame", "Il Villaggio della Pioggia"],
    ["65123707", "Takigakure", "滝", "taki", "Il Villaggio della Cascata"],
    ["65123708", "Strade e confini", "道", "risaie", "Paesi minori e covi"],
    ["65123974", "Paese delle Onde", "波", "onde", "Il ponte più lungo"],
    ["65123975", "Paese del Ferro", "鉄", "ferro", "Neve e samurai"],
    ["65123976", "Kusagakure", "草", "kusa", "Il Villaggio dell'Erba"],
    [S.flashback, "Flashback", "昔", "casa", "Il passato dei vostri ninja"],
    [S.au, "Universi alternativi", "異", "universi", "E se fosse andata diversamente?"],
    [S.archivio, "Archivio delle giocate", "庫", "tempio", "Le storie concluse"],
    [S.chiacchiere, "Chiacchiere", "談", "chiacchiere", "Fuori dal personaggio"],
    [S.giochi, "Giochi e contest", "遊", "giochi", "Sondaggi e contest"],
    [S.grafica, "Grafica e creazioni", "絵", "grafica", "Avatar, banner, fanart"]
  ].forEach(function (r) { SEC[r[0]] = { id: r[0], n: r[1], k: r[2], img: r[3], s: r[4] }; });

  /* le terre di gioco: una scheda per nazione nell'esploratore */
  var ZONES = [
    { key: "fuoco", n: "Paese del Fuoco", s: "Fuoco", k: "火", v: "Konohagakure", tint: "o", cat: "c65123689", ids: ["65123689", "65123690", "65123691", "65123955", "65123956", "65123957"],
      t: "Foreste senza fine, fiumi lenti e la nazione più ricca del continente. Konoha ospita gli Uzumaki da quarant'anni, e non tutti i suoi consiglieri ne sono felici." },
    { key: "vento", n: "Paese del Vento", s: "Vento", k: "風", v: "Sunagakure", tint: "b", cat: "c65123692", ids: ["65123692", "65123693", "65123694", "65123958", "65123959", "65123960"],
      t: "Deserto, carovane e un villaggio che sopravvive a forza di accordi. Suna vende tutto, tranne la propria lealtà." },
    { key: "acqua", n: "Paese dell'Acqua", s: "Acqua", k: "水", v: "Kirigakure", tint: "o", cat: "c65123695", ids: ["65123695", "65123696", "65123697", "65123961", "65123962", "65123963"],
      t: "Isole nella nebbia e un villaggio che ha smesso di uccidere i propri allievi solo da una generazione. I vecchi metodi non sono morti del tutto." },
    { key: "fulmine", n: "Paese del Fulmine", s: "Fulmine", k: "雷", v: "Kumogakure", tint: "b", cat: "c65123698", ids: ["65123698", "65123699", "65123700", "65123964", "65123965", "65123966"],
      t: "Picchi tra le nuvole e la forza militare più temuta dell'Accordo. Kumo rispetta i patti finché le conviene." },
    { key: "terra", n: "Paese della Terra", s: "Terra", k: "土", v: "Iwagakure", tint: "o", cat: "c65123701", ids: ["65123701", "65123702", "65123703", "65123967", "65123968", "65123969"],
      t: "Montagne, miniere, fortezze. Iwa non dimentica nessun torto della Terza Guerra, e conta ancora i debiti." },
    { key: "vortici", n: "Paese dei Vortici", s: "Vortici", k: "渦", v: "Uzushiogakure", tint: "b", cat: "c65123704", ids: ["65123704", "65123705", "65123970", "65123971", "65123972", "65123973"],
      t: "Il villaggio dei sigilli rinasce dalle sue rovine. Ogni Kage ha mandato qualcuno ad aiutare, e qualcuno a guardare." },
    { key: "minori", n: "Paesi minori", s: "Minori", k: "境", v: "Paesi senza Kage", tint: "o", cat: "c65123706", ids: ["65123706", "65123707", "65123708", "65123974", "65123975", "65123976"],
      t: "Pioggia, cascate, confini e covi di nukenin: dove l'Accordo non arriva, si combattono le guerre che i grandi villaggi non possono dichiarare." }
  ];
  var GAME = {};
  ZONES.forEach(function (z) { z.ids.forEach(function (i) { GAME[i] = z; }); });
  var STORY = {}; [S.flashback, S.au, S.archivio].forEach(function (i) { STORY[i] = 1; });
  function isGame(id) { return !!(GAME[id] || STORY[id]); }

  /* il rotolo: tutte le sezioni in ordine */
  var CATS = [
    { n: "Accademia", k: "学", ids: [S.bollettino, S.portale, S.manuale, S.codex, S.alleanze] },
    { n: "Registro Ninja", k: "録", ids: [S.registro, S.approvate, S.revisione, S.prestavolti, S.legami, S.banco, S.missioni, S.ricercati] }
  ].concat(ZONES.map(function (z) { return { n: z.n, k: z.k, ids: z.ids }; })).concat([
    { n: "Oltre la storia", k: "昔", ids: [S.flashback, S.au, S.archivio] },
    { n: "Fuori dal gioco", k: "談", ids: [S.chiacchiere, S.giochi, S.grafica] }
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
    [/kage/, 16, "Kage"], [/sannin|leggend/, 15, "Leggenda"],
    [/tokubetsu|speciale/, 11, "Jōnin speciale"], [/jonin/, 12, "Jōnin"], [/chunin/, 10, "Chūnin"],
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
    mail: '<path d="M3 6h18v12H3z"/><path d="M3 7l9 6 9-6"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    out: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4-2v-4z"/>',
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
  var MENU_IC = [[/^messenger/i, "mail", "Messenger"], [/^discussioni/i, "list", "Discussioni"], [/^notifiche/i, "bell", "Notifiche"],
    [/^amministrazione/i, "gear", "Amministrazione"], [/^moderazione/i, "shield", "Moderazione"]];
  var SUB_IC = [[/profilo|^modifica profilo/i, "user"], [/avatar|album|ffupload|immagin/i, "eye"], [/firma|blocco note|cartelle/i, "scroll"], [/impostazioni|opzioni|lingua|password/i, "gear"],
    [/esci/i, "out"], [/notific/i, "bell"], [/messagg|rubrica|archiviazione/i, "mail"], [/discussion|iscrizioni|post/i, "list"], [/gi[aà] lette/i, "seal"],
    [/sezion|categorie|pagine|blog|trasferisci/i, "map"], [/utent|grupp|newsletter|staff/i, "user"], [/statistiche|log|registro/i, "clock"], [/grafica|css|html|colori|skin/i, "flame"],
    [/cancella|ban|coda/i, "x"], [/link|banner|partner/i, "link"]];
  function subIcon(t) { for (var i = 0; i < SUB_IC.length; i++) if (SUB_IC[i][0].test(t)) return SUB_IC[i][1]; return "arrow"; }
  function accountMenus(mw, u) {
    var ul = $(":scope > ul.left", mw);
    if (!ul) return;
    ul.classList.add("nd-acc-bar");
    $$(":scope > li", ul).forEach(function (li) {
      var a = $(":scope > a", li);
      if (!a) return;
      var txt = a.textContent.replace(/\s+/g, " ").trim(), badge = (txt.match(/\d+/) || [""])[0];
      var isUser = /^user\d/.test(a.className), m = null;
      MENU_IC.forEach(function (x) { if (!m && x[0].test(txt)) m = x; });
      var ic = isUser ? "user" : m ? m[1] : "menu", lab = isUser ? "Il mio account" : m ? m[2] : txt;
      var avi = isUser ? $(".avatar img", a) : null, avs = avi ? avi.getAttribute("src") : "";
      if (isUser && avs) u.av = avs;
      a.classList.add("nd-acc-i");
      a.setAttribute("title", lab);
      a.setAttribute("aria-label", lab);
      a.innerHTML = (avs ? '<img class="nd-acc-av" src="' + esc(avs) + '" alt="">' : icon(ic)) + (badge && !isUser ? '<em class="nd-badge">' + badge + "</em>" : "") + '<span class="nd-sr">' + esc(lab) + "</span>";
      var sub = $$("ul a", li);
      if (/^notifiche/i.test(txt) || sub.length < 2) return;
      li.classList.add("nd-acc-pop");
      a.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        accountModal(lab, ic, sub, isUser ? u : null);
      }, true);
    });
  }
  function accountModal(lab, ic, links, u) {
    var many = links.length > 14;
    var cards = links.map(function (x, i) {
      var t = x.textContent.replace(/\s+/g, " ").trim(), oc = x.getAttribute("onclick");
      if (!t) return "";
      if (i === 0 && u) t = "Il mio profilo";
      return '<a class="nd-am-c" data-i="' + i + '" href="' + esc(x.getAttribute("href") || "#") + '"' + (x.getAttribute("target") ? ' target="' + esc(x.getAttribute("target")) + '"' : "") + ">" +
        icon(subIcon(t)) + "<span>" + esc(t) + "</span>" + (oc ? "<i></i>" : "") + "</a>";
    }).join("");
    var m = modal('<header class="nd-am-h"><span class="nd-am-av">' + (u && u.av ? '<img src="' + esc(u.av) + '" alt="">' : icon(ic)) + '</span><div><small>NINDŌ /// ' + esc(lab) + "</small><b>" + esc(u ? u.nick : lab) + "</b></div>" +
      '<button type="button" class="nd-am-x" data-nd-mx title="Chiudi">' + icon("x") + "</button></header>" +
      (many ? '<label class="nd-am-f">' + icon("search") + '<input type="search" placeholder="Cerca una voce…"></label>' : "") +
      '<nav class="nd-am-g' + (many ? " nd-am-many" : "") + '">' + cards + "</nav>" + (u ? '<div class="nd-am-me"></div>' : ""), "nd-modal-acc");
    /* le voci con un'azione di ForumFree (Esci, Imposta come gia' lette...) chiamano l'originale */
    $$(".nd-am-c", m).forEach(function (c) {
      var x = links[+c.getAttribute("data-i")];
      if (x.getAttribute("onclick")) c.addEventListener("click", function (e) { e.preventDefault(); closeModal(); x.click(); });
    });
    var f = $(".nd-am-f input", m);
    if (f) f.addEventListener("input", function () {
      var q = norm(f.value);
      $$(".nd-am-c", m).forEach(function (c) { c.style.display = !q || norm(c.textContent).indexOf(q) >= 0 ? "" : "none"; });
    });
    if (u && !OFF) {
      var box = $(".nd-am-me", m);
      pointsOf(u.nick).then(function (pt) {
        var h = $(".nd-am-h div", m);
        if (h) h.insertAdjacentHTML("beforeend", pt ? '<a class="nd-am-pn" href="/?t=' + pt.tid + '">' + pt.bal + " Punti Nindō</a>" : '<a class="nd-am-pn" href="/?act=Post&CODE=00&f=' + S.banco + "#nd-title=" + encodeURIComponent("Tessera · " + u.nick) + "&nd-ins=" + encodeURIComponent("#punti") + '">Apri la tessera dei Punti Nindō</a>');
      });
      registry().then(function (reg) {
        var mine = reg.byUser[u.id] || [];
        if (!mine.length) return;
        return Promise.all(mine.map(function (x) { return sheet(x.tid); })).then(function (ls) {
          box.innerHTML = '<small class="nd-lab">I tuoi ninja</small><div class="nd-am-pg">' + ls.filter(Boolean).map(miniCard).join("") + "</div>";
          ls.filter(Boolean).forEach(function (c) { balanceOf(c).then(function (b) { var e2 = $('.nd-mini[href$="t=' + c.tid + '"] .nd-mini-p', box); if (e2 && b) e2.insertAdjacentHTML("beforeend", "<em class=\"r\">" + ryo(b.bal) + "</em>"); }); });
        });
      });
    }
  }
  function frame() {
    var u = me();
    var nav = el("div", "nd-nav",
      '<button type="button" class="nd-nav-i nd-nav-scroll" data-nd-open="scroll">' + icon("scroll") + "<span>Il Rotolo</span></button>" +
      '<a class="nd-nav-i" href="' + BASE + '/?f=' + S.manuale + '">' + icon("book") + "<span>Manuale</span></a>" +
      '<a class="nd-nav-i" href="' + BASE + '/?f=' + S.codex + '">' + icon("seal") + "<span>Archivio</span></a>" +
      '<a class="nd-nav-i" href="' + BASE + '/?f=' + S.registro + '">' + icon("user") + "<span>Registro</span></a>" +
      '<a class="nd-nav-i" href="' + BASE + '/?f=' + S.missioni + '">' + icon("kunai") + "<span>Missioni</span></a>");
    var logo = el("a", "", '<span class="nd-logo-k">忍道</span><b>NINDŌ</b><small>Naruto GDR</small>');
    logo.id = "nd-logo";
    logo.href = BASE + "/";
    logo.title = "Torna alla home";
    var mw = $(".menuwrap:not(.Ghost)");
    if (mw) {
      mw.classList.add("nd-mw");
      mw.insertBefore(nav, mw.firstChild);
      mw.appendChild(logo);
      accountMenus(mw, u);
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
    var side = el("div", "", (u && !OFF ? '<button type="button" id="nd-edge" data-nd-open="me" title="Il tuo ninja"><span>忍</span><em>Il tuo ninja</em></button>' : "") +
      '<div id="nd-gauge" title="Quanto della pagina hai letto"><i></i><span>チャクラ</span></div>' +
      '<a id="nd-up" href="#" title="Torna su">' + icon("up") + "</a>");
    while (side.firstChild) d.body.appendChild(side.firstChild);
    $("#nd-up").onclick = function (e) { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); };

    if (u && !OFF) {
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
      if (which === "scroll") { rotolo(); return; }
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
    var band = sealBand();
    onScroll(function () {
      var max = d.documentElement.scrollHeight - innerHeight, pr = max > 0 ? Math.min(1, scrollY / max) : 1;
      g.style.height = pr * 100 + "%";
      H.classList.toggle("nd-scrolled", scrollY > 60);
      if (band) band.progress(pr);
    });
  }

  /* ---------- la fascia dei sigilli sotto la barra ----------
     I dodici segni delle mani, ripetuti: si accendono di chakra vicino al
     cursore, si colorano mentre scorri la pagina, e ogni tanto un impulso
     li attraversa da sinistra a destra. */
  var SEALS = [["子", "Ne · il Topo"], ["丑", "Ushi · il Bue"], ["寅", "Tora · la Tigre"], ["卯", "U · la Lepre"], ["辰", "Tatsu · il Drago"], ["巳", "Mi · il Serpente"],
    ["午", "Uma · il Cavallo"], ["未", "Hitsuji · la Capra"], ["申", "Saru · la Scimmia"], ["酉", "Tori · l'Uccello"], ["戌", "Inu · il Cane"], ["亥", "I · il Cinghiale"]];
  function sealBand() {
    var b = el("div", "", '<div class="nd-band-in"></div><span class="nd-band-tip"></span>');
    b.id = "nd-band";
    b.setAttribute("aria-hidden", "true");
    d.body.appendChild(b);
    var inner = $(".nd-band-in", b), tip = $(".nd-band-tip", b), G = [], X = [], lit = [], want = [], mx = -1e4, my = -1e4, pulse = -1, pr = 0, raf = 0, last = 0;
    var still = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function build() {
      var n = Math.max(12, Math.round(innerWidth / 30));
      inner.innerHTML = "";
      G = []; X = []; lit = []; want = [];
      for (var i = 0; i < n; i++) {
        var s = SEALS[i % 12], sp = el("span", "", s[0]);
        sp.setAttribute("data-t", s[1]);
        inner.appendChild(sp);
        G.push(sp); lit.push(0); want.push(0);
      }
      measure();
      paintProgress();
    }
    function measure() { X = G.map(function (g2) { var r = g2.getBoundingClientRect(); return r.left + r.width / 2; }); }
    function paintProgress() { var k = Math.floor(pr * G.length + 0.0001); G.forEach(function (g2, i) { g2.classList.toggle("past", i < k); }); }
    function tick(now) {
      raf = 0;
      var near = my > -50 && my < 120, any = false, dt = Math.min(64, now - (last || now)); last = now;
      if (pulse >= 0) { pulse += dt * 0.9; if (pulse > innerWidth + 200) pulse = -1; }
      for (var i = 0; i < G.length; i++) {
        var t = 0;
        if (near) { var dx = Math.abs(X[i] - mx); t = Math.max(0, 1 - dx / 150) * Math.max(0.35, 1 - Math.max(0, my - 60) / 70); }
        if (pulse >= 0) t = Math.max(t, Math.max(0, 1 - Math.abs(X[i] - pulse) / 90) * 0.85);
        lit[i] += (t - lit[i]) * 0.22;
        if (Math.abs(lit[i] - t) > 0.01) any = true;
        G[i].style.setProperty("--l", lit[i].toFixed(3));
      }
      if (any || pulse >= 0) raf = requestAnimationFrame(tick);
    }
    function kick() { if (!raf && !still) { last = 0; raf = requestAnimationFrame(tick); } }
    d.addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY;
      if (my < 120) {
        kick();
        var best = -1, bd = 1e9;
        X.forEach(function (x, i) { var dd = Math.abs(x - mx); if (dd < bd) { bd = dd; best = i; } });
        if (my > 50 && my < 80 && best >= 0 && bd < 18) { tip.textContent = G[best].getAttribute("data-t"); tip.style.left = X[best] + "px"; b.classList.add("tip"); } else b.classList.remove("tip");
      } else if (lit.some(function (v) { return v > 0.01; })) { mx = -1e4; kick(); b.classList.remove("tip"); }
    }, { passive: true });
    d.addEventListener("pointerleave", function () { mx = -1e4; kick(); });
    /* un clic nella barra: il chakra corre lungo la fascia da quel punto */
    var bar = $(".menuwrap.nd-mw");
    if (bar) bar.addEventListener("click", function (e) { pulse = Math.max(0, e.clientX - 60); kick(); });
    if (!still) setInterval(function () { if (pulse < 0 && my > 160 && !d.hidden) { pulse = 0; kick(); } }, 9000);
    var rt = 0;
    W.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(build, 200); });
    build();
    return { progress: function (p) { pr = p; paintProgress(); } };
  }

  /* ---------- il Rotolo: la navigazione del forum, un kakejiku che si srotola ---------- */
  function rotolo() {
    var cols = CATS.map(function (c, i) {
      return '<section class="nd-ro-c" style="--i:' + i + '"><h3><span>' + c.k + "</span>" + esc(c.n) + "</h3><ul>" +
        c.ids.map(function (id) { var s = SEC[id]; return '<li><a href="' + BASE + "/?f=" + id + '"><b>' + s.k + "</b><span>" + esc(s.n) + "</span></a></li>"; }).join("") + "</ul></section>";
    }).join("");
    var quick = [["swirl", "Home", BASE + "/"], ["book", "Il mondo", T.mondo ? BASE + "/?t=" + T.mondo : BASE + "/?f=" + S.manuale], ["seal", "Archivio", BASE + "/?f=" + S.codex],
      ["coin", "Mercato", T.mercato ? BASE + "/?t=" + T.mercato : BASE + "/?f=" + S.banco], ["kunai", "Missioni", BASE + "/?f=" + S.missioni], ["eye", "Ricercati", BASE + "/?f=" + S.ricercati],
      ["user", "Iscritti", BASE + "/?act=Members"]];
    var m = modal('<div class="nd-ro">' +
      '<div class="nd-ro-rod nd-ro-top"><i></i><span class="nd-ro-cord"></span></div>' +
      '<div class="nd-ro-paper"><header class="nd-ro-h"><span class="nd-ro-seal">巻</span><div><small>巻物 /// il rotolo del villaggio</small><b>Tutto il mondo ninja</b></div>' +
      '<button type="button" class="nd-ro-x" data-nd-mx title="Chiudi il rotolo">' + icon("x") + "</button></header>" +
      '<form class="nd-ro-s" action="https://www.google.com/search" method="get" target="_blank" rel="noopener">' + icon("search") +
      '<input type="search" name="q" placeholder="Cerca una sezione, o premi invio per cercare nel forum…" aria-label="Cerca"><input type="hidden" name="as_sitesearch" value="' + HOST + '"></form>' +
      '<nav class="nd-ro-q">' + quick.map(function (q) { return '<a href="' + q[2] + '">' + icon(q[0]) + "<span>" + q[1] + "</span></a>"; }).join("") +
      '<button type="button" class="nd-theme"></button></nav>' +
      '<div class="nd-ro-k">' + [["巻", "Il Manuale", [["mondo", "Il mondo"], ["regole", "Le regole"], ["sistema", "Il sistema"], ["scheda", "La scheda"], ["ranghi", "Ranghi e leggende"], ["ryo", "Ryō e missioni"], ["cronologia", "Cronologia"]]],
        ["典", "L'Archivio", [["jutsu", "Jutsu"], ["abilita", "Abilità"], ["premi", "Premi"], ["clan", "Clan"], ["org", "Organizzazioni"], ["png", "Personaggi non giocanti"], ["mercato", "Il Mercato"]]]].map(function (g) {
        return '<section><h3><span>' + g[0] + "</span>" + g[1] + "</h3><nav>" + g[2].filter(function (x) { return T[x[0]]; }).map(function (x) { return '<a href="' + BASE + "/?t=" + T[x[0]] + '">' + esc(x[1]) + "</a>"; }).join("") + "</nav></section>";
      }).join("") + "</div>" +
      '<div class="nd-ro-g">' + cols + "</div>" +
      '<footer class="nd-ro-f"><span>忍道</span><em>Un sigillo non dimentica chi l\'ha scritto.</em></footer></div>' +
      '<div class="nd-ro-rod nd-ro-bot"><i></i></div></div>', "nd-modal-ro");
    theme();
    var inp = $(".nd-ro-s input[type=search]", m);
    inp.addEventListener("input", function () {
      var q = norm(inp.value);
      $$(".nd-ro-c", m).forEach(function (c) {
        var any = 0;
        $$("li", c).forEach(function (li) { var ok = !q || norm(li.textContent).indexOf(q) >= 0; li.style.display = ok ? "" : "none"; if (ok) any++; });
        c.style.display = any ? "" : "none";
      });
    });
    setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 450);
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
        list.filter(Boolean).forEach(function (c) { balanceOf(c).then(function (bl) { var e = $('.nd-mini[href$="t=' + c.tid + '"] .nd-mini-p', b); if (e && bl) e.insertAdjacentHTML("beforeend", '<em class="r">' + ryo(bl.bal) + "</em>"); }); });
        b.innerHTML = list.filter(Boolean).map(function (c) { return miniCard(c); }).join("") +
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
    var c = $("#nd-home-cfg"), o = { intro: "", news: [], quotes: [], arc: null, allies: [] };
    if (!c) return o;
    var i = $("[data-intro]", c);
    if (i) o.intro = i.innerHTML;
    $$("[data-news]", c).forEach(function (n) { o.news.push({ date: n.getAttribute("data-date") || "", title: n.getAttribute("data-title") || "", href: n.getAttribute("data-href") || "", html: n.innerHTML }); });
    $$("[data-quote]", c).forEach(function (q) { o.quotes.push({ who: q.getAttribute("data-who") || "", html: q.innerHTML }); });
    $$("[data-ally]", c).forEach(function (a2) { o.allies.push({ n: a2.getAttribute("data-ally") || "", href: a2.getAttribute("data-href") || "#", img: a2.getAttribute("data-img") || "" }); });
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
    if (!cont || !$("ul.board") || !isHome()) return;
    H.classList.add("nd-p-home");
    var F = boardData(), ST = statsData(), C = homeCfg(), yr = year();
    var all = Object.keys(F).map(function (k) { return F[k]; });
    var latest = all.filter(function (o) { return o.last; }).sort(function (a, b) { return parseWhen(b.last.when) - parseWhen(a.last.when); }).slice(0, 5);
    var arc = C.arc || { num: "I", title: "Il Vortice si risveglia", pct: 5, href: "/?f=" + S.bollettino, html: "" };
    var mondo = T.mondo ? "/?t=" + T.mondo : "/?f=" + S.manuale;

    var hero = '<section class="nd-hero" id="nd-top">' +
      '<canvas class="nd-hero-cv" aria-hidden="true"></canvas><div class="nd-hero-fx"></div>' +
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
    var dock = [["nd-intro", "Ingresso", "swirl"], ["nd-via", "La via", "book"], ["nd-acc", "Accademia", "scroll"], ["nd-reg", "Registro", "user"], ["nd-naz", "Paesi", "map"], ["nd-alt", "Altrove", "chat"], ["nd-foot", "Il villaggio", "seal"]].map(function (x) {
      return '<a href="#' + x[0] + '" data-spy="' + x[0] + '">' + icon(x[2]) + "<em>" + x[1] + "</em></a>";
    }).join("");
    var intro = '<section class="nd-intro nd-wrap" id="nd-intro">' +
      '<div class="nd-box nd-what">' + label("何", "Che cos'è Nindō?") + '<div class="nd-what-t">' + (C.intro || "<p>Un gioco di ruolo play by forum nel mondo di Naruto.</p>") + "</div></div>" +
      '<div class="nd-news"><div class="nd-box nd-news-c">' + label("報", "Bollettino") + "<ul>" + news + '</ul><a class="nd-more" href="/?f=' + S.bollettino + '">tutto il Bollettino ' + icon("arrow") + '</a></div><div class="nd-thumbs">' + thumbs + "</div></div>" +
      '<div class="nd-cards">' + duo(img("manuale"), "o", "nd-card", '<span class="nd-card-t"><small>巻 /// leggi prima</small><b>Il Manuale</b></span>', mondo) +
      duo(img("registro"), "b", "nd-card", '<span class="nd-card-t"><small>録 /// crea il tuo ninja</small><b>Il Registro</b></span>', T.scheda ? "/?t=" + T.scheda : "/?f=" + S.registro) + "</div>" +
      '<div class="nd-latest">' + lat + "</div>" +
      '<nav class="nd-dock" aria-label="Indice della home"><small>目次</small>' + dock + "</nav></section>";

    var paths = [["Il mondo", "Anno " + yr + ", cinque nazioni", "mondo", T.mondo], ["Le regole", "I patti del villaggio", "tempio", T.regole], ["Il sistema", "Chakra, stamina, dadi", "campi", T.sistema], ["La scheda", "Crea il tuo ninja", "notte", T.scheda]];
    var via = '<section class="nd-via nd-wrap" id="nd-via"><div class="nd-via-in">' +
      '<div class="nd-via-art" aria-hidden="true"><span class="nd-via-brush">忍</span>' + spiral(5, "nd-spiral nd-via-sp") + '<span class="nd-via-ink"></span></div>' +
      '<h2 class="nd-via-t"><span>La via</span><span>del ninja</span></h2><div class="nd-via-p">' +
      paths.map(function (p, i) {
        return '<a class="nd-slant nd-duo nd-duo-' + (i % 2 ? "b" : "o") + '" href="' + (p[3] ? "/?t=" + p[3] : "/?f=" + S.manuale) + '"><img src="' + img(p[2]) + '" alt="" loading="lazy"><span><small>' + KNUM[i] + " /// " + esc(p[1]) + "</small><b>" + esc(p[0]) + "</b></span></a>";
      }).join("") + "</div></div></section>";

    var acc = '<section class="nd-cat nd-wrap" id="nd-acc">' + ghost("Accademia", "Accademia") + '<div class="nd-rows">' +
      [S.bollettino, S.portale, S.manuale, S.codex, S.alleanze].map(function (f) { return row(f, F); }).join("") + "</div></section>";

    var vils = ["Konohagakure", "Sunagakure", "Kirigakure", "Kumogakure", "Iwagakure", "Uzushiogakure", "Nukenin"];
    var side = [S.revisione, S.prestavolti, S.legami, S.banco, S.missioni, S.ricercati].map(function (f) {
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

    var zx = '<section class="nd-cat nd-wrap" id="nd-naz">' + ghost("Paesi", "Le terre di gioco") + '<div class="nd-zx"><nav class="nd-zx-tabs">' +
      ZONES.map(function (z, i) { return '<button type="button" class="' + (i ? "" : "on") + '" data-z="' + z.key + '"><span>' + z.k + "</span><b>" + esc(z.s) + "</b></button>"; }).join("") + "</nav>" +
      ZONES.map(function (z, i) {
        var items = z.ids.map(function (id, j) {
          var o = F[id] || {};
          return '<li><button type="button" class="nd-zx-li' + (j ? "" : " on") + '" data-s="' + id + '" style="--img:url(\'' + img(SEC[id].img) + "')\"><span>" + SEC[id].k + "</span><b>" + esc(SEC[id].n) + "</b><em>" + (o.topics || 0) + "</em></button></li>";
        }).join("");
        var views = z.ids.map(function (id, j) {
          var o = F[id] || { topics: 0, replies: 0 }, s = SEC[id];
          return '<div class="nd-zx-v' + (j ? "" : " on") + '" data-s="' + id + '">' +
            duo(img(s.img), z.tint, "nd-zx-img", '<span class="nd-zx-it"><b>' + esc(s.n) + "</b><small>" + esc(s.s) + "</small></span>", "/?f=" + id) +
            '<div class="nd-zx-btns"><a href="/?f=' + id + '">' + icon("map") + " Entra</a>" + (o.last ? '<a href="' + esc(o.last.href) + '">' + icon("arrow") + " Ultima giocata</a>" : '<a href="/?act=Post&amp;CODE=00&amp;f=' + id + '">' + icon("plus") + " Apri una giocata</a>") + "</div>" +
            '<div class="nd-zx-n"><span><b>' + o.topics + "</b> giocate</span><span><b>" + o.replies + "</b> messaggi</span></div>" + lastRow(o.last, true) +
            '<div class="nd-zx-d"><p>' + esc(o.desc || s.s) + "</p></div></div>";
        }).join("");
        return '<div class="nd-zx-p' + (i ? "" : " on") + '" data-z="' + z.key + '"><h3 class="nd-zx-t"><span>' + esc(z.n) + '</span><em aria-hidden="true">' + z.k + "</em></h3>" +
          '<p class="nd-zx-i"><b>' + esc(z.v) + ".</b> " + esc(z.t) + '</p><div class="nd-zx-g"><ul class="nd-zx-l">' + items + '</ul><div class="nd-zx-vs">' + views + '</div><aside class="nd-zx-st" data-z="' + z.key + '"><p class="nd-wait">Leggo lo stato del Paese…</p></aside></div></div>';
      }).join("") + "</div></section>";

    var more = '<section class="nd-cat nd-wrap nd-more2" id="nd-alt">' + ghost("Altrove", "Oltre la storia · Fuori dal gioco") + '<div class="nd-rows nd-rows-3">' +
      [S.flashback, S.au, S.archivio, S.chiacchiere, S.giochi, S.grafica].map(function (f) { return row(f, F); }).join("") + "</div></section>";

    var q = C.quotes.length ? C.quotes[Math.floor(Date.now() / 864e5) % C.quotes.length] : null;
    var allies = C.allies.length ? C.allies.map(function (a) { return '<a class="nd-ally" href="' + esc(a.href) + '" target="_blank" rel="noopener" title="' + esc(a.n) + '">' + (a.img ? '<img src="' + esc(a.img) + '" alt="' + esc(a.n) + '" loading="lazy">' : "<span>" + esc(a.n) + "</span>") + "</a>"; }).join("") : "";
    for (var ai = C.allies.length; ai < 6; ai++) allies += '<a class="nd-ally nd-ally-0" href="/?f=' + S.alleanze + '"><span>il vostro forum</span></a>';
    var foot = '<section class="nd-foot nd-wrap" id="nd-foot"><div class="nd-foot-g">' +
      '<div class="nd-num"><b>' + (ST.messaggi || "0") + "</b><span>messaggi</span></div>" +
      '<div class="nd-num"><b>' + (ST.utenti || "0") + "</b><span>ninja iscritti</span></div>" +
      '<div class="nd-num"><b>' + (ST.discussioni || "0") + "</b><span>discussioni</span></div>" +
      '<div class="nd-box nd-newest">' + label("新", "Ultimo arrivato") + (ST.last ? '<a href="' + esc(ST.last.href) + '"><b>' + esc(ST.last.n) + "</b><span>benvenuto al villaggio</span></a>" : "<b>—</b>") + "</div>" +
      '<div class="nd-box nd-online">' + label("今", "Connessi ora") + '<div class="nd-online-l">' + (ST.online.length ? ST.online.map(function (u) { return '<a href="' + esc(u.href) + '">' + esc(u.n) + "</a>"; }).join("") : "<em>nessuno in vista</em>") + "</div></div>" +
      '<div class="nd-box nd-tagbox">' + label("話", "Messaggi veloci") + '<div class="nd-tag-slot"></div></div></div>' +
      '<div class="nd-foot-q">' + (q ? '<blockquote class="nd-quote"><span class="nd-quote-k">言</span><div>' + q.html + "</div><cite>" + esc(q.who) + "</cite></blockquote>" : "") +
      '<div class="nd-allies">' + label("盟", "Alleanze") + '<div class="nd-allies-l">' + allies + '</div><div class="nd-allies-f"><a href="/?f=' + S.alleanze + '">' + icon("link") + ' Chiedi un\'alleanza</a>' +
      '<button type="button" class="nd-btn nd-ally-code">' + icon("scroll") + " Il nostro bottone</button></div></div></div>" +
      '<div class="nd-credits"><div class="nd-credits-w" aria-hidden="true">NINDŌ</div><div class="nd-credits-r">' +
      "<span>Skin, sistema e testata disegnata dal codice da <b>SKYLARK</b> per <b>NINDŌ</b></span>" +
      "<span>Il mondo ninja /// anno " + yr + " dell'Accordo /// GDR play by forum dal 2026</span>" +
      "<span>Illustrazioni Pixabay e catalogo Shinobi Inventory /// ispirato all'universo di Masashi Kishimoto</span></div></div></section>";

    var home = el("div", "nd-home", hero + intro + via + acc + reg + arcB + zx + more + foot);
    home.id = "nd-home";
    cont.insertBefore(home, cont.firstChild);
    var tag = $(".container div.tag");
    if (tag) $(".nd-tag-slot", home).appendChild(tag);
    try { heroScene($(".nd-hero", home)); } catch (e) { if (W.console) console.warn("Nindō hero", e); }
    dockSpy(home);
    loadData().then(function (D) { paeseStates(home, D); }).catch(function () { $$(".nd-zx-st", home).forEach(function (x) { x.innerHTML = ""; }); });
    var ac = $(".nd-ally-code", home);
    if (ac) ac.onclick = function () {
      var code = '<a href="https://' + HOST + '/" target="_blank"><img src="' + IMGB + 'bottone.png" alt="Nindō · Naruto GDR" width="88" height="31"></a>';
      modal('<header class="nd-am-h"><span class="nd-am-av">' + icon("link") + '</span><div><small>NINDŌ /// alleanze</small><b>Il nostro bottone</b></div><button type="button" class="nd-am-x" data-nd-mx>' + icon("x") + "</button></header>" +
        '<div class="nd-ally-m"><img src="' + IMGB + 'bottone.png" alt="" width="88" height="31"><pre class="nd-pre">' + esc(code) + "</pre><p>Copialo nel vostro forum e chiedeteci l'alleanza nella sezione Alleanze.</p></div>", "nd-modal-acc");
      addCopy($("#nd-modal"));
    };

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

  /* l'indice laterale si accende sulla parte che stai leggendo */
  function dockSpy(home) {
    var links = $$(".nd-dock a", home), secs = links.map(function (a) { return $("#" + a.getAttribute("data-spy")); });
    onScroll(function () {
      var y = innerHeight * 0.35, on = 0;
      secs.forEach(function (s2, i) { if (s2 && s2.getBoundingClientRect().top < y) on = i; });
      links.forEach(function (a, i) { a.classList.toggle("on", i === on); });
      var dk = $(".nd-dock", home), intro = $("#nd-intro", home);
      if (dk && intro) dk.classList.toggle("nd-dock-float", intro.getBoundingClientRect().bottom < 0);
    });
  }
  /* lo stato di ogni Paese, come le fazioni di Forged in the Dark */
  function paeseStates(home, D) {
    $$(".nd-zx-st", home).forEach(function (box) {
      var k = box.getAttribute("data-z"), st = D.paesi[k];
      if (!st) { box.innerHTML = ""; return; }
      var coins = "";
      for (var i = 0; i < 4; i++) coins += '<i class="' + (i < st.ricchezza ? "on" : "") + '"></i>';
      box.innerHTML = '<header><small class="nd-lab">Stato del Paese /// anno ' + year() + "</small><b>" + esc(st.umore) + "</b></header>" +
        '<div class="nd-st-k"><div><small>Livello</small><b class="nd-st-tier">' + esc(st.tier) + '</b></div><div><small>Presa</small><b class="nd-st-hold nd-st-' + (st.saldo === "forte" ? "f" : "d") + '">' + esc(st.saldo) + '</b></div><div><small>Ricchezza</small><span class="nd-st-coin">' + coins + "</span></div></div>" +
        '<div class="nd-st-t">' + miniClock("Tensione", st.tensione[0], st.tensione[1], "big") + "</div>" +
        '<dl class="nd-st-x"><dt>' + icon("coin") + " Economia</dt><dd>" + esc(st.eco) + "</dd><dt>" + icon("seal") + " Politica</dt><dd>" + esc(st.pol) + "</dd></dl>" +
        '<div class="nd-st-r"><small>Rapporti</small>' + st.rel.map(function (r) { return '<span class="nd-rel nd-rel-' + norm(r[1]).replace(/[^a-z]/g, "") + '"><b>' + esc(r[0]) + "</b>" + esc(r[1]) + "</span>"; }).join("") + "</div>" +
        '<div class="nd-st-o"><small>Orologi delle fazioni</small>' + st.orologi.map(function (o) { return miniClock(o[0], o[1], o[2]); }).join("") + "</div>";
    });
  }

  function miniClock(name, v, m, cls) {
    return '<div class="nd-stc' + (cls ? " " + cls : "") + '"><i style="--v:' + Math.round(v / m * 100) + '%"></i><b>' + esc(name) + "</b><em>" + v + "/" + m + "</em></div>";
  }

  /* ---------- la testata disegnata dal codice: il Vortice ----------
     Cielo, sole (o luna), creste di montagne a inchiostro, un mare calmo e,
     al centro, il gorgo di Uzushio: migliaia di gocce di chakra che girano
     a spirale verso il centro. Foglie che cadono, nebbia che scorre,
     tutto si sposta un poco con il mouse. Giorno e notte hanno due palette. */
  function heroScene(host) {
    var cv = $(".nd-hero-cv", host);
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext("2d"), still = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var Wd = 0, Ht = 0, DPR = Math.min(W.devicePixelRatio || 1, 1.6), layers = null, P = [], L = [], mx = 0, my = 0, tx = 0, ty = 0, t0 = performance.now(), run = false, vis = true, raf = 0;
    var trail = d.createElement("canvas"), tc = trail.getContext("2d");
    function pal() {
      var night = H.classList.contains("nd-notte");
      return night ? {
        night: true, sky: ["#06070d", "#0f1426", "#1d2440", "#38304a"], sun: "#f3ead4", sunGlow: "rgba(243,234,212,.16)",
        ridge: ["#2a2f4a", "#20253c", "#171b2e", "#0f1220", "#090b14"], sea: ["#0d1122", "#05060c"], mist: "rgba(120,140,200,.10)",
        ink: ["rgba(255,122,40,", "rgba(70,130,255,", "rgba(255,226,180,"], leaf: ["#ff7a1a", "#ffb04a", "#3d6bff"], grain: 0.05, kj: "rgba(255,255,255,.035)"
      } : {
        night: false, sky: ["#f4ead8", "#f1dcc0", "#eec7a2", "#e7b089"], sun: "#e2452a", sunGlow: "rgba(226,69,42,.12)",
        ridge: ["#c9b9a3", "#a99a88", "#7d7366", "#4d4740", "#26231f"], sea: ["#ded0bb", "#c8b8a0"], mist: "rgba(250,244,232,.55)",
        ink: ["rgba(24,20,18,", "rgba(200,52,30,", "rgba(40,70,160,"], leaf: ["#c8341e", "#2a2622", "#d98b2b"], grain: 0.07, kj: "rgba(20,16,12,.05)"
      };
    }
    var C = pal();
    /* rumore 1D a ottave per le creste */
    function rnd(seed) { var s = seed >>> 0; return function () { s = (s + 0x6d2b79f5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    function noise1(seed, n) { var r = rnd(seed), v = []; for (var i = 0; i <= n; i++) v.push(r()); return function (x) { x = Math.max(0, Math.min(n - 1e-6, x * n)); var i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return v[i] * (1 - u) + v[i + 1] * u; }; }
    function ridgeFn(seed) {
      var o = [noise1(seed, 4), noise1(seed + 7, 9), noise1(seed + 13, 23), noise1(seed + 29, 61)];
      return function (x) { return o[0](x) * 0.55 + o[1](x) * 0.27 + o[2](x) * 0.12 + Math.abs(o[3](x) - 0.5) * 0.12; };
    }
    function vortex() { var sm = Wd < 760; return { x: Wd * (sm ? 0.5 : 0.73), y: Ht * (sm ? 0.8 : 0.79), r: Math.min(Wd * (sm ? 0.42 : 0.25), Ht * 0.5) }; }
    function build() {
      C = pal();
      var w = Wd * DPR, h = Ht * DPR;
      layers = [];
      /* cielo */
      var sky = d.createElement("canvas"); sky.width = w; sky.height = h;
      var s = sky.getContext("2d");
      var g = s.createLinearGradient(0, 0, 0, h * 0.72);
      C.sky.forEach(function (c, i) { g.addColorStop(i / (C.sky.length - 1), c); });
      s.fillStyle = g; s.fillRect(0, 0, w, h);
      /* stelle di notte, fibre di carta di giorno */
      var r = rnd(42), i;
      if (C.night) {
        for (i = 0; i < 260; i++) { var a = r(); s.fillStyle = "rgba(255,248,230," + (0.15 + a * 0.6).toFixed(2) + ")"; s.fillRect(r() * w, r() * h * 0.6, a > 0.93 ? 2 * DPR : DPR, a > 0.93 ? 2 * DPR : DPR); }
      } else {
        s.strokeStyle = "rgba(120,90,60,.045)"; s.lineWidth = DPR;
        for (i = 0; i < 380; i++) { var x0 = r() * w, y0 = r() * h, len = (8 + r() * 30) * DPR, an = r() * Math.PI; s.beginPath(); s.moveTo(x0, y0); s.lineTo(x0 + Math.cos(an) * len, y0 + Math.sin(an) * len); s.stroke(); }
      }
      /* il sole: un disco pieno con un alone, come un timbro */
      var sx = w * 0.73, sy = h * 0.28, sr = Math.min(w, h) * 0.13;
      var gl = s.createRadialGradient(sx, sy, sr * 0.6, sx, sy, sr * 3.2); gl.addColorStop(0, C.sunGlow); gl.addColorStop(1, "rgba(0,0,0,0)");
      s.fillStyle = gl; s.fillRect(0, 0, w, h);
      s.fillStyle = C.sun; s.beginPath(); s.arc(sx, sy, sr, 0, Math.PI * 2); s.fill();
      if (C.night) { s.fillStyle = "rgba(10,12,24,.10)"; [[.3, -.2, .18], [-.25, .25, .12], [.05, .4, .08]].forEach(function (c) { s.beginPath(); s.arc(sx + c[0] * sr, sy + c[1] * sr, c[2] * sr, 0, 7); s.fill(); }); }
      /* righe di nuvola che tagliano il sole */
      s.fillStyle = C.sky[0];
      [[-1.3, .25, 2.4, .07], [-.4, .55, 2.0, .05], [-1.8, -.35, 1.6, .045]].forEach(function (c) { roundBar(s, sx + c[0] * sr, sy + c[1] * sr, c[2] * sr, c[3] * sr); });
      layers.push({ c: sky, k: 0.004 });
      /* le creste: dalla più lontana alla più vicina */
      var ridges = [[0.40, 0.17, 11, 0.010], [0.48, 0.20, 23, 0.018], [0.56, 0.18, 37, 0.028], [0.64, 0.16, 51, 0.04]];
      ridges.forEach(function (rg, k) {
        var cv2 = d.createElement("canvas"); cv2.width = w + 80 * DPR; cv2.height = h;
        var q = cv2.getContext("2d"), f = ridgeFn(rg[2]), base = h * rg[0], amp = h * rg[1], W2 = cv2.width;
        q.beginPath(); q.moveTo(0, h);
        for (var x = 0; x <= W2; x += 3 * DPR) q.lineTo(x, base - f(x / W2) * amp);
        q.lineTo(W2, h); q.closePath();
        var gg = q.createLinearGradient(0, base - amp, 0, base + amp * 0.6);
        gg.addColorStop(0, C.ridge[k]); gg.addColorStop(1, mix(C.ridge[k], C.sky[3], C.night ? 0.25 : 0.55));
        q.fillStyle = gg; q.fill();
        /* pennellate d'inchiostro sul crinale */
        q.save(); q.clip();
        var rr = rnd(rg[2] * 3);
        q.strokeStyle = C.night ? "rgba(255,255,255,.035)" : "rgba(30,24,20,.06)";
        for (var j = 0; j < 140; j++) { var px = rr() * W2, py = base - f(px / W2) * amp + rr() * amp * 0.9; q.lineWidth = (0.5 + rr() * 1.6) * DPR; q.beginPath(); q.moveTo(px, py); q.quadraticCurveTo(px + 14 * DPR, py + 6 * DPR, px + (20 + rr() * 40) * DPR, py + (10 + rr() * 20) * DPR); q.stroke(); }
        q.restore();
        /* pagode e torri sulla cresta di mezzo */
        if (k === 2) towers(q, f, base, amp, W2, rnd(77));
        layers.push({ c: cv2, k: rg[3] });
      });
      /* il mare con il riflesso */
      var sea = d.createElement("canvas"); sea.width = w + 80 * DPR; sea.height = h;
      var e = sea.getContext("2d"), top = h * 0.66;
      var sg = e.createLinearGradient(0, top, 0, h); sg.addColorStop(0, C.sea[0]); sg.addColorStop(1, C.sea[1]);
      e.fillStyle = sg; e.fillRect(0, top, sea.width, h - top);
      var rr2 = rnd(5);
      for (i = 0; i < 90; i++) { var yy = top + Math.pow(rr2(), 1.6) * (h - top), ww = (10 + rr2() * 70) * DPR * (0.4 + (yy - top) / (h - top)); e.fillStyle = C.night ? "rgba(243,234,212," + (0.05 + rr2() * 0.08) + ")" : "rgba(255,250,240," + (0.15 + rr2() * 0.2) + ")"; e.fillRect(rr2() * sea.width, yy, ww, DPR); }
      e.fillStyle = C.night ? "rgba(243,234,212,.10)" : "rgba(226,69,42,.10)";
      for (i = 0; i < 14; i++) { var ry = top + 6 * DPR + i * 7 * DPR; e.fillRect(sx - (34 - i * 2) * DPR + 40 * DPR, ry, (68 - i * 4) * DPR, 2 * DPR); }
      layers.push({ c: sea, k: 0.05 });
      /* grana della carta, sopra tutto */
      var gr = d.createElement("canvas"); gr.width = 256; gr.height = 256;
      var gq = gr.getContext("2d"), im = gq.createImageData(256, 256), r3 = rnd(9);
      for (i = 0; i < im.data.length; i += 4) { var v = r3() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255 * C.grain * r3(); }
      gq.putImageData(im, 0, 0);
      layers.grain = gq.createPattern(gr, "repeat");
      trail.width = w; trail.height = h;
      tc.clearRect(0, 0, w, h);
      seed();
    }
    function roundBar(s, x, y, w, h) { s.beginPath(); s.moveTo(x + h, y); s.lineTo(x + w - h, y); s.arc(x + w - h, y + h, h, -Math.PI / 2, Math.PI / 2); s.lineTo(x + h, y + 2 * h); s.arc(x + h, y + h, h, Math.PI / 2, Math.PI * 1.5); s.fill(); }
    function mix(a, b, t) {
      var p = function (c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }, A = p(a), B = p(b);
      return "rgb(" + A.map(function (v, i) { return Math.round(v + (B[i] - v) * t); }).join(",") + ")";
    }
    function towers(q, f, base, amp, W2, r) {
      q.fillStyle = C.ridge[3];
      [0.18, 0.31, 0.82].forEach(function (xr, n) {
        var x = W2 * xr, y = base - f(xr) * amp, s = (n === 1 ? 1.25 : 0.9) * DPR, lv = n === 1 ? 5 : 3;
        for (var i = 0; i < lv; i++) {
          var ww = (26 - i * 4) * s, hh = 9 * s, yy = y - i * 11 * s;
          q.beginPath(); q.moveTo(x - ww, yy - hh * 0.3); q.quadraticCurveTo(x, yy - hh * 1.4, x + ww, yy - hh * 0.3); q.lineTo(x + ww * 0.55, yy - hh * 0.75); q.lineTo(x - ww * 0.55, yy - hh * 0.75); q.closePath(); q.fill();
          q.fillRect(x - ww * 0.42, yy - hh * 0.75, ww * 0.84, 7 * s);
        }
        q.fillRect(x - 1.2 * s, y - lv * 11 * s - 14 * s, 2.4 * s, 14 * s);
      });
    }
    /* le gocce del gorgo: ognuna ha un raggio, un angolo e una velocità */
    function seed() {
      var v = vortex(), n = Wd < 700 ? 520 : 1100, r = rnd(Date.now() & 0xffff);
      P = [];
      for (var i = 0; i < n; i++) P.push(newP(v, r, true));
      L = [];
      for (i = 0; i < (Wd < 700 ? 9 : 18); i++) L.push(newLeaf(r, true));
    }
    function newP(v, r, any) {
      var rad = any ? Math.pow(r(), 0.7) * v.r * 1.15 : v.r * (0.95 + r() * 0.25);
      return { a: r() * Math.PI * 2, rad: rad, sp: 0.6 + r() * 0.8, c: r() < 0.74 ? 0 : r() < 0.6 ? 1 : 2, w: 0.5 + r() * 1.6, life: 0, px: 0, py: 0, fresh: true };
    }
    function newLeaf(r, any) {
      return { x: r() * Wd, y: any ? r() * Ht : -20 - r() * 60, vx: 0.15 + r() * 0.5, vy: 0.25 + r() * 0.55, a: r() * 6, va: (r() - 0.5) * 0.04, s: 4 + r() * 6, c: Math.floor(r() * 3), z: 0.4 + r() * 0.9 };
    }
    function resize() {
      var b = host.getBoundingClientRect();
      Wd = Math.max(320, Math.round(b.width)); Ht = Math.max(320, Math.round(b.height));
      cv.width = Wd * DPR; cv.height = Ht * DPR;
      build();
      draw(0, true);
    }
    var r4 = rnd(1234);
    function step(dt) {
      var v = vortex(), k = Math.min(dt, 50) / 16.7;
      P.forEach(function (p) {
        var om = (0.0035 + 0.55 / (p.rad + 18)) * p.sp * k;
        p.a += om;
        p.rad -= (0.08 + p.rad * 0.0026) * p.sp * k;
        p.life += k;
        if (p.rad < 3) { var np = newP(v, r4, false); for (var key in np) p[key] = np[key]; }
      });
      L.forEach(function (l, i) {
        l.x += (l.vx + Math.sin((performance.now() / 1000) * 0.7 + i) * 0.35) * l.z * k;
        l.y += l.vy * l.z * k; l.a += l.va * k;
        if (l.y > Ht + 30 || l.x > Wd + 30) { var nl = newLeaf(r4, false); nl.x = r4() * Wd * 0.9; for (var key2 in nl) l[key2] = nl[key2]; }
      });
    }
    function draw(t, first) {
      var w = cv.width, h = cv.height;
      tx += (mx - tx) * 0.05; ty += (my - ty) * 0.05;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      layers.forEach(function (l, i) {
        var ox = -40 * DPR + tx * l.k * w, oy = ty * l.k * h * 0.4;
        ctx.drawImage(l.c, i ? ox : 0, i ? oy : 0);
      });
      /* nebbia che scorre tra le creste: nuvole morbide, mai bordi netti */
      var tt = t / 1000;
      for (var m = 0; m < 7; m++) {
        var sp2 = 6 + (m % 3) * 4, span = w * 1.6, mxp = ((m * 0.37 * span + tt * sp2 * DPR * 10) % span) - w * 0.3;
        var myp = h * (0.44 + (m % 4) * 0.055) + Math.sin(tt * 0.2 + m) * 6 * DPR, rw = w * (0.22 + (m % 3) * 0.07), rh = (26 + (m % 2) * 18) * DPR;
        ctx.save(); ctx.translate(mxp, myp); ctx.scale(rw / rh, 1);
        var gm = ctx.createRadialGradient(0, 0, 0, 0, 0, rh);
        gm.addColorStop(0, C.mist); gm.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = gm; ctx.beginPath(); ctx.arc(0, 0, rh, 0, 7); ctx.fill(); ctx.restore();
      }
      /* il gorgo: scie che sbiadiscono */
      var v = vortex(), cx = (v.x + tx * 18) * DPR, cy = (v.y + ty * 10) * DPR;
      tc.globalCompositeOperation = "destination-out";
      tc.fillStyle = "rgba(0,0,0," + (first ? 1 : 0.075) + ")";
      tc.fillRect(0, 0, w, h);
      tc.globalCompositeOperation = C.night ? "lighter" : "source-over";
      tc.lineCap = "round";
      P.forEach(function (p) {
        var x = cx + Math.cos(p.a) * p.rad * DPR, y = cy + Math.sin(p.a) * p.rad * DPR * 0.42;
        if (!p.fresh) {
          var fade = Math.min(1, p.life / 40) * Math.min(1, p.rad / 30);
          tc.strokeStyle = C.ink[p.c] + (0.55 * fade).toFixed(3) + ")";
          tc.lineWidth = p.w * DPR * (0.4 + p.rad / v.r);
          tc.beginPath(); tc.moveTo(p.px, p.py); tc.lineTo(x, y); tc.stroke();
        }
        p.px = x; p.py = y; p.fresh = false;
      });
      ctx.drawImage(trail, 0, 0);
      /* l'occhio del gorgo */
      var eg = ctx.createRadialGradient(cx, cy, 0, cx, cy, v.r * 0.32 * DPR);
      eg.addColorStop(0, C.night ? "rgba(120,170,255,.35)" : "rgba(20,16,14,.35)"); eg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = eg; ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.42); ctx.translate(-cx, -cy); ctx.beginPath(); ctx.arc(cx, cy, v.r * 0.32 * DPR, 0, 7); ctx.fill(); ctx.restore();
      /* foglie */
      L.forEach(function (l) {
        ctx.save(); ctx.translate((l.x + tx * 30 * l.z) * DPR, (l.y + ty * 14 * l.z) * DPR); ctx.rotate(l.a); ctx.scale(DPR * l.z, DPR * l.z);
        ctx.fillStyle = C.leaf[l.c]; ctx.globalAlpha = 0.85;
        ctx.beginPath(); ctx.moveTo(-l.s, 0); ctx.quadraticCurveTo(0, -l.s * 0.75, l.s, 0); ctx.quadraticCurveTo(0, l.s * 0.75, -l.s, 0); ctx.fill();
        ctx.globalAlpha = 0.5; ctx.strokeStyle = C.night ? "#000" : "#fff"; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-l.s * 0.8, 0); ctx.lineTo(l.s * 0.8, 0); ctx.stroke();
        ctx.restore();
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = layers.grain; ctx.fillRect(0, 0, w, h);
    }
    function loop(now) {
      if (!run) return;
      var dt = now - t0; t0 = now;
      step(dt); draw(now, false);
      raf = requestAnimationFrame(loop);
    }
    function play() { if (run || still || !vis || d.hidden) return; run = true; t0 = performance.now(); raf = requestAnimationFrame(loop); }
    function pause() { run = false; cancelAnimationFrame(raf); }
    resize();
    if (still) { for (var i = 0; i < 90; i++) { step(16); draw(i * 16, i === 0); } }
    else play();
    var rt = 0;
    W.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(resize, 160); });
    host.addEventListener("pointermove", function (e) { var b = host.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width - 0.5; my = (e.clientY - b.top) / b.height - 0.5; });
    host.addEventListener("pointerleave", function () { mx = 0; my = 0; });
    if ("IntersectionObserver" in W) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; if (vis) play(); else pause(); }).observe(host);
    d.addEventListener("visibilitychange", function () { if (d.hidden) pause(); else play(); });
    /* il tema cambia: si ridipinge tutto */
    new MutationObserver(function () { var n = H.classList.contains("nd-notte"); if (n !== C.night) { build(); if (!run) draw(0, true); } }).observe(H, { attributes: true, attributeFilter: ["class"] });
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
    if (f === S.missioni) missionBoard(fo);
    if (f === S.ricercati) bountyBoard(fo);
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

  /* ---------- Ufficio Missioni e Ricercati: bacheche interattive ---------- */
  function fields(text, keys) {
    var o = {}, cur = null;
    String(text || "").split("\n").forEach(function (raw) {
      var line = raw.trim(), m = line.match(/^([^:]{2,26}?)\s*:\s*(.*)$/), k = m ? norm(m[1]) : "";
      if (m && keys[k]) { cur = keys[k]; o[cur] = m[2].trim(); return; }
      if (cur && line && /^(obiettivi|crimini|descrizione)$/.test(cur)) o[cur] += (o[cur] ? "\n" : "") + line;
      else if (!line) cur = null;
    });
    return o;
  }
  var MKEYS = { "rango": "rango", "committente": "committente", "cliente": "committente", "luogo": "luogo", "dove": "luogo", "posti": "posti", "partecipanti": "posti",
    "ricompensa": "ricompensa", "paga": "ricompensa", "scadenza": "scadenza", "stato": "stato", "obiettivi": "obiettivi", "obiettivo": "obiettivi", "narratore": "master", "master": "master", "descrizione": "descrizione" };
  var MTAG = /\[(iscrizione|ritiro|esito|inizio)(?:[  ]+([^\[\]]*?))?[  ]*\]/gi;
  function parseMission(tid, tp, D) {
    var first = tp.posts[0] || { text: "" }, f = fields(first.text, MKEYS), party = [], esito = null, started = false, by = {};
    var rg = (String(f.rango || "C").match(/[SABCD]/i) || ["C"])[0].toUpperCase();
    tp.posts.forEach(function (p, i) {
      var m;
      MTAG.lastIndex = 0;
      while ((m = MTAG.exec(p.text))) {
        var k = m[1].toLowerCase(), a = (m[2] || "").trim();
        if (k === "iscrizione" && a) { if (!party.some(function (x) { return norm(x) === norm(a); })) { party.push(a); by[norm(a)] = p.uid; } }
        else if (k === "ritiro" && a) party = party.filter(function (x) { return norm(x) !== norm(a) || by[norm(a)] !== p.uid; });
        else if (k === "inizio") started = true;
        else if (k === "esito" && i > 0) {
          var ok = isStaff(p) || p.uid === first.uid || Object.keys(by).some(function (n) { return by[n] === p.uid; });
          if (ok) esito = { v: /fall|fail|persa/i.test(a) ? "fallita" : "completata", note: a.replace(/^(completata|fallita)\s*/i, ""), who: p.nick };
        }
      }
    });
    var seats = num(f.posti) || 4, st = String(f.stato || "").toLowerCase();
    var state = esito ? esito.v : /chius|annull/.test(st) ? "chiusa" : started || party.length >= seats ? "in corso" : "aperta";
    var reward = num(f.ricompensa) || (D ? D.eco.missione[rg] : 0);
    return { tid: tid, title: tp.title, rango: rg, committente: f.committente || "", luogo: f.luogo || "", seats: seats, reward: reward, scadenza: f.scadenza || "", master: f.master || "",
      obiettivi: f.obiettivi || "", party: party, esito: esito, state: state, desc: first.text.split("\n").filter(function (l) { var m = l.match(/^([^:]{2,26}?)\s*:/); return l.trim() && !(m && MKEYS[norm(m[1])]) && !/#missione/i.test(l); }).slice(0, 4).join(" ") };
  }
  function missionInfo(tid) { return Promise.all([allPosts(tid), loadData().catch(function () { return null; })]).then(function (x) { return x[0].posts.length ? parseMission(tid, x[0], x[1]) : null; }); }
  var STC = { aperta: ["Aperta", "o"], "in corso": ["In corso", "b"], completata: ["Completata", "g"], fallita: ["Fallita", "r"], chiusa: ["Chiusa", "x"] };
  function missionCard(m, full) {
    var pips = "";
    for (var i = 0; i < m.seats; i++) pips += '<i class="' + (i < m.party.length ? "on" : "") + '"></i>';
    return '<article class="nd-ms nd-ms-' + m.rango + '">' +
      '<span class="nd-ms-rk">' + m.rango + "</span><div class=\"nd-ms-b\"><small class=\"nd-ms-st nd-mst-" + STC[m.state][1] + '">' + STC[m.state][0] + "</small>" +
      (full ? "<h2>" + esc(m.title) + "</h2>" : '<a class="nd-ms-t" href="/?t=' + m.tid + '"><b>' + esc(m.title) + "</b></a>") +
      '<dl class="nd-ms-f">' + [["Committente", m.committente], ["Luogo", m.luogo], ["Narratore", m.master], ["Scadenza", m.scadenza]].filter(function (x) { return x[1]; }).map(function (x) { return "<dt>" + x[0] + "</dt><dd>" + esc(x[1]) + "</dd>"; }).join("") + "</dl>" +
      (full && m.obiettivi ? '<div class="nd-ms-o"><small>Obiettivi</small>' + m.obiettivi.split("\n").map(function (l) { return "<p>" + esc(l.replace(/^[-•]\s*/, "")) + "</p>"; }).join("") + "</div>" : (!full && m.desc ? '<p class="nd-ms-d">' + esc(m.desc.slice(0, 160)) + (m.desc.length > 160 ? "…" : "") + "</p>" : "")) +
      '<div class="nd-ms-p"><span class="nd-ms-pips">' + pips + "</span><em>" + m.party.length + " / " + m.seats + "</em>" + (m.party.length ? '<span class="nd-ms-who">' + m.party.map(esc).join(" · ") + "</span>" : "<span class=\"nd-ms-who\">nessuno iscritto</span>") + "</div>" +
      '<div class="nd-ms-r"><span>' + icon("coin") + " " + ryo(m.reward) + " <small>a testa</small></span>" + (m.esito ? '<span class="nd-ms-es">' + esc(m.esito.v) + " · " + esc(m.esito.who) + "</span>" : "") +
      (m.state === "aperta" ? '<button type="button" class="nd-btn nd-ms-join" data-tid="' + m.tid + '">' + icon("plus") + " Iscriviti</button>" : "") +
      (full && m.state !== "completata" && m.state !== "fallita" ? '<button type="button" class="nd-btn nd-btn-o nd-ms-end" data-tid="' + m.tid + '">' + icon("seal") + " Chiudi la missione</button>" : "") + "</div></div></article>";
  }
  function pickPG(cb) {
    var u = me();
    if (!u) return cb(null);
    registry().then(function (reg) {
      var mine = reg.byUser[u.id] || [];
      if (mine.length <= 1) return cb(mine[0] ? mine[0].title : u.nick);
      var m = modal('<header class="nd-am-h"><span class="nd-am-av">' + icon("user") + '</span><div><small>NINDŌ /// iscrizione</small><b>Con quale ninja?</b></div><button type="button" class="nd-am-x" data-nd-mx>' + icon("x") + "</button></header>" +
        '<nav class="nd-am-g">' + mine.map(function (x) { return '<button type="button" class="nd-am-c" data-n="' + esc(x.title) + '">' + icon("user") + "<span>" + esc(x.title) + "</span></button>"; }).join("") + "</nav>", "nd-modal-acc");
      m.addEventListener("click", function (e) { var b = e.target.closest("[data-n]"); if (b) { closeModal(); cb(b.getAttribute("data-n")); } });
    });
  }
  function boardClicks(root) {
    root.addEventListener("click", function (e) {
      var j = e.target.closest(".nd-ms-join");
      if (j) { pickPG(function (n) { if (n) prefill(j.getAttribute("data-tid"), "[iscrizione " + n + "]\n"); }); return; }
      var x = e.target.closest(".nd-ms-end");
      if (x) prefill(x.getAttribute("data-tid"), "[esito completata] Com'è andata:\n");
    });
  }
  function missionBoard(fo) {
    var rows = topicRows(d).slice(0, 30);
    var box = el("section", "nd-board nd-mboard", '<header class="nd-board-h"><small class="nd-lab">任 /// Ufficio Missioni</small><h2>La bacheca delle missioni</h2>' +
      "<p>Ogni missione è un topic: il primo messaggio dice rango, luogo, posti e ricompensa. Ci si iscrive con un clic; il narratore (o la squadra) la chiude con <code>[esito completata]</code> e la ricompensa si incassa dal proprio conto con <code>[missione numero]</code>.</p>" +
      '<a class="nd-btn" href="/?act=Post&CODE=00&f=' + S.missioni + "#nd-ins=" + encodeURIComponent("#missione\nRango: C\nCommittente: \nLuogo: \nPosti: 4\nRicompensa: 3000\nScadenza: \nNarratore: \nObiettivi:\n- \n\nDescrizione della missione.") + '">' + icon("plus") + " Proponi una missione</a></header>" +
      '<div class="nd-board-cols">' + ["aperta", "in corso", "conclusa"].map(function (k) { return '<div class="nd-board-c" data-k="' + k + '"><h3>' + (k === "conclusa" ? "Concluse" : STC[k][0]) + "<em>0</em></h3><div class=\"nd-board-l\"><p class=\"nd-wait\">Leggo i rotoli…</p></div></div>"; }).join("") + "</div>");
    fo.parentNode.insertBefore(box, fo);
    boardClicks(box);
    Promise.all(rows.map(function (r) { return missionInfo(r.tid).catch(function () { return null; }); })).then(function (list) {
      var col = { aperta: [], "in corso": [], conclusa: [] };
      list.filter(Boolean).forEach(function (m) { (m.state === "aperta" ? col.aperta : m.state === "in corso" ? col["in corso"] : col.conclusa).push(m); });
      Object.keys(col).forEach(function (k) {
        var c = $('.nd-board-c[data-k="' + k + '"]', box);
        $("em", c).textContent = col[k].length;
        $(".nd-board-l", c).innerHTML = col[k].length ? col[k].map(function (m) { return missionCard(m, false); }).join("") : '<p class="nd-empty">Nessuna.</p>';
      });
    });
  }
  function missionHead(t) {
    var box = el("section", "nd-mhead", '<p class="nd-wait">Leggo la missione…</p>'), hd = $(".nd-th", t);
    t.insertBefore(box, hd ? hd.nextSibling : t.firstChild);
    boardClicks(box);
    missionInfo(param("t")).then(function (m) { box.innerHTML = m ? missionCard(m, true) : ""; });
  }
  /* ---------- i Ricercati ---------- */
  var BKEYS = { "nome": "nome", "ricercato": "nome", "villaggio": "villaggio", "villaggio d'origine": "villaggio", "rango": "rango", "rango bingo": "rango", "taglia": "taglia",
    "crimini": "crimini", "accuse": "crimini", "ultimo avvistamento": "avvistamento", "avvistamento": "avvistamento", "stato": "stato", "ritratto": "ritratto", "immagine": "ritratto", "specialita": "spec", "pericolosita": "rango" };
  var BTAG = /\[(avvistamento|cattura)(?:[  ]+([^\[\]]*?))?[  ]*\]/gi;
  function parseBounty(tid, tp, D) {
    var first = tp.posts[0] || { text: "" }, f = fields(first.text, BKEYS), seen = [], by = "", state = /catturat|mort|preso/i.test(f.stato || "") ? "catturato" : "ricercato";
    tp.posts.slice(1).forEach(function (p) {
      var m;
      BTAG.lastIndex = 0;
      while ((m = BTAG.exec(p.text))) {
        var a = (m[2] || "").trim();
        if (m[1].toLowerCase() === "avvistamento") seen.push({ t: a, who: p.nick, when: p.when });
        else if (isStaff(p)) { state = "catturato"; by = a; }
      }
    });
    var rg = (String(f.rango || "B").match(/[SABCD]/i) || ["B"])[0].toUpperCase(), ritr = (String(f.ritratto || "").match(/https?:\/\/\S+/) || [""])[0];
    return { tid: tid, nome: f.nome || tp.title, villaggio: f.villaggio || "", rango: rg, taglia: num(f.taglia) || (D ? D.eco.taglia[rg] : 0), crimini: f.crimini || "", spec: f.spec || "",
      avv: seen.length ? seen[seen.length - 1].t : f.avvistamento || "", seen: seen, state: state, by: by, ritratto: ritr };
  }
  function bountyInfo(tid) { return Promise.all([allPosts(tid), loadData().catch(function () { return null; })]).then(function (x) { return x[0].posts.length ? parseBounty(tid, x[0], x[1]) : null; }); }
  function poster(b, full) {
    var v = village(b.villaggio);
    return '<article class="nd-wanted' + (b.state === "catturato" ? " nd-wanted-x" : "") + '"><header><span>手配書</span><b>Ricercato</b><small>Libro Bingo /// rango ' + b.rango + "</small></header>" +
      '<div class="nd-wanted-p"' + (b.ritratto ? ' style="--p:url(\'' + esc(b.ritratto) + "')\"" : "") + ">" + (b.ritratto ? "" : "<b>" + v.k + "</b>") + '<span class="nd-wanted-rk">' + b.rango + "</span></div>" +
      (full ? "<h2>" + esc(b.nome) + "</h2>" : '<a href="/?t=' + b.tid + '"><h3>' + esc(b.nome) + "</h3></a>") +
      '<p class="nd-wanted-v">' + esc(v.n || b.villaggio || "Villaggio sconosciuto") + (b.spec ? " · " + esc(b.spec) : "") + "</p>" +
      '<div class="nd-wanted-t"><small>Taglia</small><b>' + ryo(b.taglia) + "</b><em>vivo o morto</em></div>" +
      (b.crimini ? '<p class="nd-wanted-c">' + esc(full ? b.crimini : b.crimini.slice(0, 110) + (b.crimini.length > 110 ? "…" : "")) + "</p>" : "") +
      (b.avv ? '<p class="nd-wanted-a">' + icon("eye") + " Ultimo avvistamento: " + esc(b.avv) + "</p>" : "") +
      (b.state === "catturato" ? '<span class="nd-wanted-stamp">Catturato' + (b.by ? "<small>da " + esc(b.by) + "</small>" : "") + "</span>" : "") +
      (full && b.seen.length ? '<ul class="nd-wanted-l">' + b.seen.map(function (s) { return "<li><b>" + esc(s.t) + "</b><small>" + esc(s.who) + " · " + esc(s.when) + "</small></li>"; }).join("") + "</ul>" : "") + "</article>";
  }
  function bountyBoard(fo) {
    var rows = topicRows(d).slice(0, 36);
    var box = el("section", "nd-board nd-bboard", '<header class="nd-board-h"><small class="nd-lab">賞 /// Libro Bingo</small><h2>I Ricercati</h2>' +
      "<p>I nukenin con una taglia sulla testa. Chi li avvista scrive <code>[avvistamento luogo]</code>; quando lo staff registra la cattura con <code>[cattura Nome del ninja]</code>, chi li ha presi incassa dal conto con <code>[taglia numero]</code>.</p>" +
      '<a class="nd-btn" href="/?act=Post&CODE=00&f=' + S.ricercati + "#nd-ins=" + encodeURIComponent("#ricercato\nNome: \nVillaggio d'origine: \nRango bingo: B\nTaglia: 40000\nSpecialità: \nCrimini: \nUltimo avvistamento: \nRitratto: ") + '">' + icon("plus") + " Appendi un avviso</a></header>" +
      '<div class="nd-wanted-g"><p class="nd-wait">Stacco gli avvisi dalla bacheca…</p></div>');
    fo.parentNode.insertBefore(box, fo);
    Promise.all(rows.map(function (r) { return bountyInfo(r.tid).catch(function () { return null; }); })).then(function (list) {
      list = list.filter(Boolean).sort(function (a, b) { return (a.state === "catturato") - (b.state === "catturato") || b.taglia - a.taglia; });
      $(".nd-wanted-g", box).innerHTML = list.length ? list.map(function (b) { return poster(b, false); }).join("") : '<p class="nd-empty">Nessun avviso appeso.</p>';
    });
  }
  function bountyHead(t) {
    var box = el("section", "nd-bhead", '<p class="nd-wait">Leggo l\'avviso…</p>'), hd = $(".nd-th", t);
    t.insertBefore(box, hd ? hd.nextSibling : t.firstChild);
    bountyInfo(param("t")).then(function (b) { box.innerHTML = b ? poster(b, true) : ""; });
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
    "premi": "premi", "premio": "premi", "abilita speciali": "abil", "talenti": "abil", "taglia": "taglia",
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
      return '<tr data-pop="jutsu" data-name="' + esc(j.n) + '" data-g="' + esc(j.r) + '" data-sheet="' + esc([j.t, "costo " + j.cost + " " + j.res].filter(Boolean).join(" · ")) + '"><td><span class="nd-rk nd-rk-' + (j.r || "x") + '">' + (j.r || "–") + "</span></td><td><b>" + esc(j.n) + "</b>" + (j.t ? "<small>" + esc(j.t) + "</small>" : "") +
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
      "</b><span>Stamina</span><small>" + formulaS + "</small></div>" + "" + "</div></div></div>" +
      '<h3 class="nd-bg-h"><span>技</span>Azioni</h3><div class="nd-bg-grid">' + grid + "</div>" +
      '<h3 class="nd-bg-h"><span>術</span>Jutsu</h3><table class="nd-bg-j"><thead><tr><th>Rango</th><th>Tecnica</th><th>Azione</th><th>Costo</th></tr></thead><tbody>' + jt + "</tbody></table>" +
      (c.abil || c.premi ? '<div class="nd-bg-pills">' + String(c.abil || "").split(/[,;]/).map(function (a) { a = a.trim(); return a && !/^(nessun|-)/i.test(a) ? '<span class="nd-w nd-pill nd-pill-a" role="button" data-pop="abilita" data-name="' + esc(a) + '"><span>技</span><small>Abilità</small><b>' + esc(a) + "</b></span>" : ""; }).join("") +
        String(c.premi || "").split(/[,;]/).map(function (a) { a = a.trim(); return a && !/^(nessun|-)/i.test(a) ? '<span class="nd-w nd-pill nd-pill-p" role="button" data-pop="premio" data-name="' + esc(a) + '"><span>賞</span><small>Premio</small><b>' + esc(a) + "</b></span>" : ""; }).join("") + "</div>" : "") +
      '<div class="nd-bg-more">' + [["Natura del chakra", c.natura], ["Kekkei genkai", c.kekkei], ["Prestavolto", c.volto], ["Taglia", c.taglia]].filter(function (x) { return x[1] && !/^(nessun[oa]?|-|—)$/i.test(x[1].trim()); })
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

  /* ---------- l'Archivio del Ninja: jutsu, abilità, premi, clan, organizzazioni, PNG ---------- */
  var RANK_INFO = {
    E: ["1", "Nessun danno", "Piccoli trucchi: luce, acqua, fuga da una presa"],
    D: ["1", "Danno 1", "Un bersaglio, oppure un aiuto (+1 dado) per una azione"],
    C: ["2", "Danno 2 a uno, o 1 in zona", "Oppure blocca un'azione, oppure +1 dado per lo scambio"],
    B: ["3", "Danno 3 a uno, o 2 in zona", "Oppure blocca finché non si resiste"],
    A: ["5", "Danno 3 in zona, o 3 perforante", "Richiede Jōnin (o un maestro)"],
    S: ["8", "Danno 4, letale", "Solo con un premio o un evento"]
  };
  var MAXRANK = { Studente: "D", Genin: "C", "Chūnin": "B", "Jōnin": "A", "Jōnin speciale": "B", Leggenda: "S", Kage: "S" };
  var addP = null;
  /* lo staff aggiunge voci scrivendo righe in un topic, senza toccare GitHub */
  function loadAll() {
    return loadData().then(function (D) {
      if (D._merged || !T.aggiunte) return D;
      if (addP) return addP;
      addP = getDoc("/?t=" + T.aggiunte).then(function (doc) {
        $$("li.post", doc).forEach(function (li) { textLines(postBody(li)).forEach(function (l) { addLine(D, l); }); });
        D._merged = true;
        return D;
      }).catch(function () { return D; });
      return addP;
    });
  }
  function addLine(D, line) {
    var p = line.split("|").map(function (x) { return x.trim(); });
    var k = norm(p[0]);
    if (k === "jutsu" && p.length >= 8) D.jutsu.push({ c: norm(p[1]), g: p[2].toUpperCase(), n: p[3], jp: p[4], a: p[5], p: p[6], e: p[7], d: p[8] || "", extra: 1 });
    else if ((k === "abilita" || k === "abilità") && p.length >= 4) D.abil.push([norm(p[1]), p[2], p[3]]);
    else if (k === "premio" && p.length >= 6) D.premi.push({ k: norm(p[2]).replace(/\W/g, ""), f: norm(p[1]), n: p[2], jp: "", rar: p[3], req: p[4], eff: p[5].split(";").map(function (x) { return x.trim(); }), prezzo: p[6] || "", extra: 1 });
    else if (k === "oggetto" && p.length >= 5) D.items.push({ id: "X-" + D.items.length, c: +p[1] || 15, n: p[2], p: num(p[3]), m: num(p[3]) ? "m" : "x", e: p[4], pos: -1, extra: 1 });
  }
  function catOfJ(D, j) {
    if (j.c === "clan") { var cl = D.clan.filter(function (c) { return c.k === j.clan; })[0]; return { n: "Clan " + (cl ? cl.n : ""), kj: cl ? cl.kj : "家", res: /colpire|forzare|schivare|celarsi/i.test(j.a) ? "stamina" : "chakra" }; }
    return D.cats.filter(function (c) { return c.k === j.c; })[0] || { n: j.c, kj: "術", res: "chakra" };
  }
  function costOf(D, j) { var c = catOfJ(D, j); return { n: COST[j.g] || 2, res: c.res }; }
  function findJutsu(D, name) {
    var k = norm(name);
    if (!k) return null;
    var exact = D.jutsu.filter(function (j) { return norm(j.n) === k || norm(j.jp) === k; })[0];
    if (exact) return exact;
    return D.jutsu.filter(function (j) { var a = norm(j.n), b = norm(j.jp); return (k.length > 4 && (a.indexOf(k) >= 0 || b.indexOf(k) >= 0)) || (a.length > 4 && k.indexOf(a) >= 0); })[0] || null;
  }
  function findIn(list, name, key) {
    var k = norm(name);
    return list.filter(function (x) { return norm(key ? x[key] : x[1]) === k; })[0] || list.filter(function (x) { var a = norm(key ? x[key] : x[1]); return k.length > 3 && (a.indexOf(k) >= 0 || k.indexOf(a) >= 0); })[0] || null;
  }
  function rk(g) { return '<span class="nd-rk nd-rk-' + (g || "x") + '">' + (g || "?") + "</span>"; }
  function jCard(D, j, i) {
    var c = catOfJ(D, j), co = costOf(D, j);
    return '<button type="button" class="nd-jc" data-ji="' + i + '"><span class="nd-jc-h">' + rk(j.g) + '<span class="nd-jc-k">' + c.kj + "</span><b>" + esc(j.n) + "</b><small>" + esc(j.jp) + "</small></span>" +
      '<span class="nd-jc-m"><em>' + esc(j.a) + "</em><em>" + esc(j.p) + '</em><em class="nd-jc-c nd-jc-' + co.res + '">−' + co.n + " " + co.res + "</em></span>" +
      '<span class="nd-jc-e">' + esc(j.e) + "</span></button>";
  }
  function jutsuModal(D, j, extra) {
    var c = catOfJ(D, j), co = costOf(D, j), info = RANK_INFO[j.g] || ["", "", ""];
    modal('<article class="nd-card-m nd-card-j"><header>' + rk(j.g) + '<span class="nd-card-kj">' + c.kj + "</span><div><small>" + esc(c.n) + (c.it ? " · " + esc(c.it) : "") + " /// rango " + esc(j.g) + "</small><b>" + esc(j.n) + "</b><em>" + esc(j.jp) + "</em></div>" +
      '<button type="button" class="nd-am-x" data-nd-mx title="Chiudi">' + icon("x") + "</button></header>" +
      '<div class="nd-card-stats"><span><small>Azione</small>' + esc(j.a) + "</span><span><small>Portata</small>" + esc(j.p) + '</span><span class="nd-jc-' + co.res + '"><small>Costo</small>' + co.n + " " + co.res + "</span><span><small>Rango</small>" + esc(info[1]) + "</span></div>" +
      '<div class="nd-card-e"><small>Nel gioco</small><p>' + esc(j.e) + "</p></div>" + (j.d ? '<p class="nd-card-d">' + esc(j.d) + "</p>" : "") +
      (extra || "") + '<footer><span>Si usa con <code>[jutsu ' + esc(j.n) + ' tiro]</code></span><span>' + esc(info[2]) + "</span></footer></article>", "nd-modal-card");
  }
  function premioModal(D, p) {
    var f = D.pfam.filter(function (x) { return x.k === p.f; })[0] || { n: "", kj: "賞" };
    modal('<article class="nd-card-m nd-card-p"><header><span class="nd-card-kj nd-card-kj-p">' + f.kj + "</span><div><small>Premio /// " + esc(f.n) + "</small><b>" + esc(p.n) + "</b><em>" + esc(p.jp || "") + "</em></div>" +
      '<button type="button" class="nd-am-x" data-nd-mx title="Chiudi">' + icon("x") + "</button></header>" +
      '<div class="nd-card-stats"><span><small>Rarità</small>' + esc(p.rar) + '</span><span class="nd-pn-p"><small>Prezzo</small>' + (p.pn ? p.pn + " Punti Nindō" : "solo con un evento") + "</span></div>" +
      '<div class="nd-card-e"><small>Come si ottiene</small><p>' + esc(p.req) + "</p></div>" +
      '<div class="nd-card-e"><small>Che cosa dà</small><ul>' + p.eff.map(function (e) { return "<li>" + esc(e) + "</li>"; }).join("") + "</ul></div>" +
      '<div class="nd-card-e nd-card-dark"><small>Il lato oscuro</small><p>' + esc(p.prezzo) + "</p></div>" +
      (p.pn ? '<div class="nd-buy nd-pn-buy"><p class="nd-wait">Cerco la tua tessera…</p></div>' : "") + "</article>", "nd-modal-card");
    var bx = $(".nd-pn-buy", $("#nd-modal")), u = me();
    if (!bx) return;
    if (!u || OFF) { bx.innerHTML = "<p>Entra nel forum per riscattare i premi.</p>"; return; }
    Promise.all([pointsOf(u.nick), registry()]).then(function (x) {
      var pt = x[0], mine = (x[1].byUser[u.id] || []).map(function (r) { return r.title; });
      if (!pt) { bx.innerHTML = '<p>Non hai ancora una tessera dei Punti Nindō.</p><a class="nd-btn" href="' + BASE + "/?act=Post&CODE=00&f=" + S.banco + "#nd-title=" + encodeURIComponent("Tessera · " + u.nick) + "&nd-ins=" + encodeURIComponent("#punti\nLa tessera dei Punti Nindō di " + u.nick + ".") + '">' + icon("plus") + " Apri la tessera</a>"; return; }
      bx.innerHTML = '<span class="nd-buy-t">' + p.pn + " PN</span>" + (mine.length > 1 ? '<label>Per <select class="nd-pn-pg">' + mine.map(function (n) { return "<option>" + esc(n) + "</option>"; }).join("") + "</select></label>" : "") +
        '<button type="button" class="nd-btn nd-pn-go"' + (pt.bal < p.pn ? " disabled" : "") + ">" + icon("star") + " Riscatta</button><small>Sulla tua tessera: " + pt.bal + " PN. I requisiti del premio valgono sempre: lo staff controlla.</small>";
      $(".nd-pn-go", bx).onclick = function () { var sel = $(".nd-pn-pg", bx), pg = sel ? sel.value : mine[0] || ""; prefill(pt.tid, "[riscatta " + p.n + (pg ? " per " + pg : "") + "]\n"); };
    });
  }
  function abilModal(D, a) {
    var A = ATTR.filter(function (x) { return x[0] === a[0]; })[0] || ["", "", "", "技"];
    modal('<article class="nd-card-m"><header><span class="nd-card-kj">' + A[3] + "</span><div><small>Abilità /// via del " + esc(A[2] || "") + "</small><b>" + esc(a[1]) + "</b></div>" +
      '<button type="button" class="nd-am-x" data-nd-mx title="Chiudi">' + icon("x") + '</button></header><div class="nd-card-e"><small>Effetto</small><p>' + esc(a[2]) + "</p></div>" +
      "<footer><span>Si mostra in gioco con <code>[abilità " + esc(a[1]) + "]</code></span></footer></article>", "nd-modal-card");
  }
  function chips(name, list) {
    return '<div class="nd-chips" data-f="' + name + '"><button type="button" class="on" data-v="">Tutti</button>' + list.map(function (x) { return '<button type="button" data-v="' + esc(x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div>";
  }
  function bindChips(root, apply) {
    root.addEventListener("click", function (e) {
      var b = e.target.closest(".nd-chips button");
      if (!b) return;
      $$("button", b.parentNode).forEach(function (x) { x.classList.toggle("on", x === b); });
      apply();
    });
  }
  function chipVal(root, f) { var b = $('.nd-chips[data-f="' + f + '"] button.on', root); return b ? b.getAttribute("data-v") : ""; }
  /* le pagine dell'Archivio: un marcatore #archivio:tipo nel primo messaggio */
  var ARCH = {
    jutsu: function (D, box) {
      var cats = D.cats.map(function (c) { return [c.k, '<span class="nd-ck">' + c.kj + "</span>" + c.n]; }).concat([["clan", '<span class="nd-ck">家</span>Clan']]);
      box.innerHTML = '<div class="nd-arch-intro"><p>Ogni categoria ha <b>dodici tecniche</b> con la stessa distribuzione: una di rango E, due di D, quattro di C, tre di B, due di A. Le tecniche di rango S arrivano solo con i premi e gli eventi.</p>' +
        '<div class="nd-tw"><table class="nd-tab nd-power"><tr><th>Rango</th><th>Costo</th><th>Massimo nel gioco</th><th>In più</th></tr>' +
        Object.keys(RANK_INFO).map(function (g) { return "<tr><td>" + rk(g) + "</td><td>" + RANK_INFO[g][0] + "</td><td>" + RANK_INFO[g][1] + "</td><td>" + RANK_INFO[g][2] + "</td></tr>"; }).join("") + "</table></div></div>" +
        '<div class="nd-arch-bar"><label class="nd-arch-s">' + icon("search") + '<input type="search" placeholder="Cerca un jutsu, in italiano o in giapponese…"></label>' +
        chips("c", cats) + chips("g", ["E", "D", "C", "B", "A"].map(function (g) { return [g, "Rango " + g]; })) +
        chips("r", [["chakra", "Chakra"], ["stamina", "Stamina"]]) +
        '<select class="nd-arch-sel" data-f="a"><option value="">Ogni azione</option>' + Object.keys(ACT).map(function (k) { return '<option value="' + ACT[k].n + '">' + ACT[k].n + "</option>"; }).join("") + "</select></div>" +
        '<p class="nd-arch-n"></p><div class="nd-jg">' + D.jutsu.map(function (j, i) { return jCard(D, j, i); }).join("") + "</div>";
      var inp = $("input", box), sel = $(".nd-arch-sel", box);
      function apply() {
        var q = norm(inp.value), c = chipVal(box, "c"), g = chipVal(box, "g"), r = chipVal(box, "r"), a = sel.value, n = 0;
        $$(".nd-jc", box).forEach(function (b) {
          var j = D.jutsu[+b.getAttribute("data-ji")], co = costOf(D, j);
          var ok = (!c || j.c === c) && (!g || j.g === g) && (!r || co.res === r) && (!a || j.a === a) && (!q || norm(j.n + " " + j.jp + " " + j.e).indexOf(q) >= 0);
          b.style.display = ok ? "" : "none";
          if (ok) n++;
        });
        $(".nd-arch-n", box).textContent = n + " tecniche";
      }
      inp.addEventListener("input", apply); sel.addEventListener("change", apply); bindChips(box, apply); apply();
      box.addEventListener("click", function (e) { var b = e.target.closest(".nd-jc"); if (b) jutsuModal(D, D.jutsu[+b.getAttribute("data-ji")]); });
    },
    abilita: function (D, box) {
      box.innerHTML = '<div class="nd-arch-intro"><p>Le abilità non sono jutsu: sono talenti che restano sempre attivi. Tre vie da dieci, tutte della stessa forza: un dado, un effetto o un punto di costo in una situazione precisa.</p>' +
        '<div class="nd-tw"><table class="nd-tab"><tr><th>Rango</th><th>Abilità</th></tr><tr><td>Studente</td><td>0</td></tr><tr><td>Genin</td><td>1</td></tr><tr><td>Chūnin</td><td>2</td></tr><tr><td>Jōnin speciale</td><td>2 (più la maestria nella specialità)</td></tr><tr><td>Jōnin</td><td>3</td></tr><tr><td>Leggenda</td><td>5</td></tr></table></div>' +
        "<p>Altre abilità si comprano con <b>6 PX</b>, come un pallino. Il tratto del clan non conta tra le abilità.</p></div>" +
        '<div class="nd-ab-cols">' + ATTR.map(function (A) {
          return '<section class="nd-ab-c nd-bg-' + A[0] + '"><h3><span>' + A[3] + "</span>Via del " + esc(A[2]) + "<small>" + A[1] + "</small></h3>" +
            D.abil.map(function (a, i) { return a[0] === A[0] ? '<button type="button" class="nd-ab" data-ai="' + i + '"><b>' + esc(a[1]) + "</b><span>" + esc(a[2]) + "</span></button>" : ""; }).join("") + "</section>";
        }).join("") + "</div>";
      box.addEventListener("click", function (e) { var b = e.target.closest(".nd-ab"); if (b) abilModal(D, D.abil[+b.getAttribute("data-ai")]); });
    },
    premi: function (D, box) {
      box.innerHTML = '<div class="nd-arch-intro"><p>I premi sono i poteri che fanno la leggenda: occhi, sangue, contratti, armi, bijū. Non si comprano con i PX ma con i <b>Punti Nindō</b>, la moneta fuori dal gioco che si guadagna giocando: il prezzo segue la rarità, i requisiti valgono sempre e ognuno ha un lato oscuro. Alcuni arrivano solo con gli eventi. Sette famiglie da cinque.</p></div>' +
        '<nav class="nd-pf-tabs">' + D.pfam.map(function (f, i) { return '<button type="button" class="' + (i ? "" : "on") + '" data-pf="' + f.k + '"><span>' + f.kj + "</span><b>" + esc(f.n) + "</b><small>" + esc(f.it) + "</small></button>"; }).join("") + "</nav>" +
        D.pfam.map(function (f, i) {
          return '<div class="nd-pf' + (i ? "" : " on") + '" data-pf="' + f.k + '">' + D.premi.map(function (p, j) {
            return p.f === f.k ? '<button type="button" class="nd-pr" data-pi="' + j + '"><span class="nd-pr-k">' + f.kj + "</span><b>" + esc(p.n) + "</b><em>" + esc(p.jp || "") + "</em><small>" + esc(p.rar) + '</small><i class="nd-pr-pn">' + (p.pn ? p.pn + " PN" : "evento") + "</i><span>" + esc(p.eff[0]) + "</span></button>" : "";
          }).join("") + "</div>";
        }).join("");
      box.addEventListener("click", function (e) {
        var t = e.target.closest(".nd-pf-tabs button");
        if (t) { var k = t.getAttribute("data-pf"); $$(".nd-pf-tabs button", box).forEach(function (b) { b.classList.toggle("on", b === t); }); $$(".nd-pf", box).forEach(function (x) { x.classList.toggle("on", x.getAttribute("data-pf") === k); }); return; }
        var b = e.target.closest(".nd-pr"); if (b) premioModal(D, D.premi[+b.getAttribute("data-pi")]);
      });
    },
    clan: function (D, box) {
      box.innerHTML = '<div class="nd-arch-intro"><p>Sedici clan, ognuno con un tratto gratuito per chi ci nasce, tre tecniche segrete (una di rango C, una di B, una di A) e i premi a cui può aspirare. Chi non ha clan sceglie un\'abilità in più.</p></div>' +
        '<div class="nd-cl-g">' + D.clan.map(function (c, i) {
          var hj = D.jutsu.filter(function (j) { return j.clan === c.k; });
          return '<article class="nd-cl" style="--cl:' + c.col + '"><header><span class="nd-cl-mon">' + c.kj + "</span><div><b>" + esc(c.n) + "</b><small>" + esc(c.v) + "</small></div></header>" +
            "<p>" + esc(c.d) + '</p><div class="nd-cl-t"><small>Tratto · ' + esc(c.tratto[0]) + "</small>" + esc(c.tratto[1]) + "</div>" +
            '<div class="nd-cl-j">' + hj.map(function (j) { return '<button type="button" data-ji="' + D.jutsu.indexOf(j) + '">' + rk(j.g) + "<b>" + esc(j.n) + "</b></button>"; }).join("") + "</div>" +
            (c.premi.length ? '<div class="nd-cl-p"><small>Premi</small>' + c.premi.map(function (k) { var p = D.premi.filter(function (x) { return x.k === k; })[0]; return p ? '<button type="button" data-pi="' + D.premi.indexOf(p) + '">' + esc(p.n) + "</button>" : ""; }).join("") + "</div>" : "") + "</article>";
        }).join("") + "</div>";
      box.addEventListener("click", function (e) {
        var j = e.target.closest("[data-ji]"); if (j) return jutsuModal(D, D.jutsu[+j.getAttribute("data-ji")]);
        var p = e.target.closest("[data-pi]"); if (p) premioModal(D, D.premi[+p.getAttribute("data-pi")]);
      });
    },
    organizzazioni: function (D, box) {
      var groups = [];
      D.orgs.forEach(function (o) { if (groups.indexOf(o.g) < 0) groups.push(o.g); });
      box.innerHTML = '<div class="nd-arch-intro"><p>Dodici organizzazioni in tre gruppi da quattro: quelle dei villaggi, quelle delle nazioni e delle terre neutrali, e quelle che lavorano nell\'ombra.</p></div>' +
        groups.map(function (g) {
          return '<h3 class="nd-org-g">' + esc(g) + '</h3><div class="nd-org-l">' + D.orgs.filter(function (o) { return o.g === g; }).map(function (o) {
            return '<article class="nd-org"><span class="nd-org-k">' + o.kj + "</span><div><b>" + esc(o.n) + "</b><small>" + esc(o.sede) + " /// " + esc(o.capo) + "</small><p>" + esc(o.d) + "</p>" +
              '<dl><dt>Come si entra</dt><dd>' + esc(o.entra) + "</dd><dt>Che cosa dà</dt><dd>" + esc(o.da) + '</dd></dl><span class="nd-org-play">Giocabile: ' + esc(o.gioca) + "</span></div></article>";
          }).join("") + "</div>";
        }).join("");
    },
    png: function (D, box) {
      var places = [];
      D.png.forEach(function (p) { if (places.indexOf(p.l) < 0) places.push(p.l); });
      box.innerHTML = '<div class="nd-arch-intro"><p>I personaggi non giocanti li muove lo staff: danno missioni, prendono decisioni, compaiono negli eventi. Sono tutti originali di Nindō.</p></div>' +
        places.map(function (l) {
          var v = village(l);
          return '<section class="nd-png-s"><h3><span>' + v.k + "</span>" + esc(l) + '</h3><div class="nd-png-l">' + D.png.filter(function (p) { return p.l === l; }).map(function (p) {
            return '<article class="nd-png"><span class="nd-png-i">' + esc(p.n.charAt(0)) + "</span><div><b>" + esc(p.n) + "</b><small>" + esc(p.r) + "</small><p>" + esc(p.d) + "</p></div></article>";
          }).join("") + "</div></section>";
        }).join("");
    }
  };
  function archiveMarker(td) {
    var txt = unent(td.innerHTML.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, " "));
    var m = txt.match(/#(archivio|mercato|conto|missione|ricercato|aggiunte|punti)(?::([a-zà]+))?(?![a-zà])/);
    return m ? { k: m[1].toLowerCase(), v: (m[2] || "").toLowerCase().replace("à", "a") } : null;
  }
  function archivePage(kind, td) {
    var box = el("div", "nd-arch nd-arch-" + kind, '<p class="nd-wait">Apro l\'archivio…</p>');
    var keep = el("div", "nd-raw");
    keep.hidden = true;
    while (td.firstChild) keep.appendChild(td.firstChild);
    td.appendChild(box);
    td.appendChild(keep);
    td.classList.add("nd-archtd");
    loadAll().then(function (D) {
      var intro = unent(keep.innerHTML.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, " ")).replace(/#archivio:[a-zà]+/i, "").trim();
      ARCH[kind](D, box);
      if (intro) box.insertAdjacentHTML("afterbegin", '<p class="nd-arch-lead">' + esc(intro) + "</p>");
    }).catch(function (e) { box.innerHTML = '<p class="nd-wait">Non riesco a caricare l\'archivio (' + esc(e.message) + ").</p>"; });
  }
  /* nelle giocate e nelle schede: clic su un jutsu, un'abilità, un premio o un oggetto */
  function bindPopups(root) {
    root.addEventListener("click", function (e) {
      var t = e.target.closest("[data-pop]");
      if (!t) return;
      e.preventDefault();
      var kind = t.getAttribute("data-pop"), name = t.getAttribute("data-name") || "";
      loadAll().then(function (D) {
        if (kind === "jutsu") {
          var j = findJutsu(D, name), sj = t.getAttribute("data-sheet");
          var ex = sj ? '<div class="nd-card-e nd-card-sheet"><small>Nella scheda</small><p>' + esc(sj) + "</p></div>" : "";
          if (j) jutsuModal(D, j, ex);
          else modal('<article class="nd-card-m"><header>' + rk(t.getAttribute("data-g") || "") + '<span class="nd-card-kj">術</span><div><small>Tecnica della scheda</small><b>' + esc(name) + '</b></div><button type="button" class="nd-am-x" data-nd-mx>' + icon("x") + "</button></header>" +
            ex + '<p class="nd-card-d">Questa tecnica non è nell\'Archivio del Ninja: vale quello che c\'è scritto nella scheda approvata.</p></article>', "nd-modal-card");
        } else if (kind === "abilita") {
          var a = findIn(D.abil, name) || null;
          if (!a) D.clan.forEach(function (c) { if (norm(c.tratto[0]) === norm(name)) a = ["", c.tratto[0], c.tratto[1] + " (tratto del clan " + c.n + ")"]; });
          if (a) abilModal(D, a);
        } else if (kind === "premio") {
          var p = findIn(D.premi, name, "n");
          if (p) premioModal(D, p);
        } else if (kind === "oggetto") {
          var it = findItem(D, name);
          if (it) itemModal(D, it);
        }
      });
    });
  }

  /* ---------- il Banco dei Ryō: mercato, conti, stipendi ---------- */
  function sprite(it, cls) {
    if (!it || it.pos < 0) return '<span class="nd-it-img nd-it-none ' + (cls || "") + '">品</span>';
    var x = (it.pos % 4) / 3 * 100, y = Math.floor(it.pos / 4) / 3 * 100;
    return '<span class="nd-it-img ' + (cls || "") + '" style="background-image:url(\'' + DIR + "img/mercato/m" + (it.c < 10 ? "0" : "") + it.c + ".webp');background-position:" + x + "% " + y + '%"></span>';
  }
  function findItem(D, name) {
    var k = norm(name).replace(/\s*x\s*\d+$/, "");
    var id = k.match(/^si-?(\d{1,3})$/);
    if (id) { var code = "SI-" + ("00" + id[1]).slice(-3); return D.items.filter(function (i) { return i.id === code; })[0] || null; }
    return D.items.filter(function (i) { return norm(i.n) === k; })[0] || D.items.filter(function (i) { return k.length > 3 && norm(i.n).indexOf(k) >= 0; })[0] || null;
  }
  var MKT = { m: ["Al mercato", "nd-mk-m"], n: ["Mercato nero", "nd-mk-n"], x: ["Non in vendita", "nd-mk-x"] };
  function itemModal(D, it, buy) {
    var col = D.mcols.filter(function (c) { return c.k === it.c; })[0] || { n: "" };
    var m = modal('<article class="nd-card-m nd-card-it"><header>' + sprite(it, "nd-it-big") + '<div><small>' + esc(col.n) + " /// " + esc(it.id) + "</small><b>" + esc(it.n) + '</b><em class="' + MKT[it.m][1] + '">' + MKT[it.m][0] + "</em></div>" +
      '<button type="button" class="nd-am-x" data-nd-mx title="Chiudi">' + icon("x") + "</button></header>" +
      '<div class="nd-card-stats"><span><small>Prezzo</small>' + (it.p ? ryo(it.p) : "—") + "</span><span><small>Si rivende a</small>" + (it.p ? ryo(Math.floor(it.p / 2)) : "—") + "</span>" + (it.a && it.a.uses ? "<span><small>Uso</small>consumabile</span>" : "") + "</div>" +
      '<div class="nd-card-e"><small>Nel gioco</small><p>' + esc(it.e) + "</p></div>" +
      (buy && it.p ? '<div class="nd-buy">' + buy + "</div>" : "") +
      '<footer><span>In giocata: <code>[oggetto ' + esc(it.n) + "]</code></span><span>Nel conto: <code>[compra " + esc(it.id) + " x1]</code></span></footer></article>", "nd-modal-card");
    return m;
  }
  /* i conti: un topic per personaggio nel Banco dei Ryō */
  var bankP = null;
  function banks() {
    var c = store.get("banks", 3e5);
    if (c) return Promise.resolve(c);
    if (bankP) return bankP;
    bankP = getDoc("/?f=" + S.banco).then(function (doc) {
      var rows = topicRows(doc), steps = [];
      $$('a[href*="st="]', doc).forEach(function (a) { var s = +param("st", a.getAttribute("href")); if (s && steps.indexOf(s) < 0) steps.push(s); });
      return Promise.all(steps.slice(0, 6).map(function (s) { return getDoc("/?f=" + S.banco + "&st=" + s).then(topicRows).catch(function () { return []; }); }))
        .then(function (more) { more.forEach(function (r) { rows = rows.concat(r); }); store.set("banks", rows); return rows; });
    }).catch(function () { return []; });
    return bankP;
  }
  function contoRow(rows, c) {
    var n = norm(c.nome);
    return rows.filter(function (r) { var t = norm(r.title).replace(/^conto\s*[·:\-–]?\s*/, ""); return t === n || (t.length > 3 && (t.indexOf(n) >= 0 || n.indexOf(t) >= 0)); })[0] || null;
  }
  /* tutte le pagine di un topic, messaggio per messaggio */
  var allP = {};
  function allPosts(tid, ttl) {
    if (String(tid) === param("t")) ttl = 1;
    var key = "tp:" + tid, c = ttl === 1 ? null : store.get(key, ttl || 18e4);
    if (c) return Promise.resolve(c);
    if (allP[tid]) return allP[tid];
    allP[tid] = getDoc("/?t=" + tid).then(function (doc) {
      var steps = [];
      $$('a[href*="st="]', doc).forEach(function (a) { var s = +param("st", a.getAttribute("href")); if (s && steps.indexOf(s) < 0) steps.push(s); });
      var h1 = $(".mback_center h1", doc) || $(".mtitle h1", doc);
      return Promise.all(steps.slice(0, 12).map(function (s) { return getDoc("/?t=" + tid + "&st=" + s).catch(function () { return null; }); })).then(function (docs) {
        var list = [];
        [doc].concat(docs).forEach(function (x) { if (x) $$("li.post", x).forEach(function (li) { var p = readPost(li); list.push(slimPost(p)); }); });
        var o = { title: h1 ? h1.textContent.trim() : "", posts: list };
        store.set(key, o);
        return o;
      });
    }).catch(function () { return { title: "", posts: [] }; });
    return allP[tid];
  }
  function slimPost(p) {
    return { id: p.id, uid: p.uid, nick: p.nick, group: p.group, when: p.when, edited: p.edited || "", text: p.td ? textLines(p.td).join("\n") : "" };
  }
  function isStaff(p) { return /amministrat|moderat|staff|admin|fondat/i.test(p.group || ""); }
  var LEDGER = /\[(stipendio|compra|vendi|usa|missione|taglia|paga|apertura)(?:[  ]+([^\[\]]*?))?[  ]*\]/gi;
  function monthKey(dt) { return dt.getFullYear() + "-" + dt.getMonth(); }
  var MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
  function rankName(r) { var n = norm(r); for (var i = 0; i < RANKS.length; i++) if (RANKS[i][0].test(n)) return RANKS[i][2]; return "Genin"; }
  /* il libro mastro: ogni riga controllata, niente saldo sotto zero */
  function ledger(D, c, topic, ownerUid) {
    var rk2 = rankName(c.rango), bal = D.eco.start[rk2] || 3000, inv = {}, rows = [{ t: "Apertura del conto (" + rk2 + ")", v: bal, ok: true, bal: bal, when: "" }];
    var months = {}, claims = {}, pend = [];
    topic.posts.forEach(function (p) {
      var mine = !ownerUid || p.uid === ownerUid, staff = isStaff(p), dt = parseWhen(p.when), m;
      LEDGER.lastIndex = 0;
      while ((m = LEDGER.exec(p.text))) {
        var k = m[1].toLowerCase(), a = (m[2] || "").trim(), r = { t: "", v: 0, ok: true, when: p.when, who: p.nick, post: p.id, edited: p.edited };
        if (!mine && !staff) { r.t = "[" + k + "] scritto da chi non possiede il conto"; r.ok = false; rows.push(r); continue; }
        if (k === "stipendio") {
          var mk = monthKey(dt);
          r.t = "Stipendio di " + MESI[dt.getMonth()] + " (" + rk2 + ")";
          if (months[mk]) { r.ok = false; r.t += ": già ritirato questo mese"; }
          else { months[mk] = 1; r.v = D.eco.stip[rk2] || 1500; }
        } else if (k === "compra" || k === "vendi" || k === "usa") {
          var qm = a.match(/\s*x\s*(\d+)\s*$/i), q = qm ? Math.max(1, Math.min(99, +qm[1])) : 1, it = findItem(D, a.replace(/\s*x\s*\d+\s*$/i, ""));
          if (!it) { r.t = "[" + k + "] oggetto sconosciuto: " + a; r.ok = false; }
          else if (k === "compra") {
            r.t = "Acquisto: " + it.n + (q > 1 ? " ×" + q : ""); r.item = it;
            if (!it.p || it.m === "x") { r.ok = false; r.t += " (non in vendita)"; }
            else if (bal < it.p * q) { r.ok = false; r.t += " (fondi insufficienti)"; }
            else { r.v = -it.p * q; inv[it.id] = (inv[it.id] || 0) + q; }
          } else if (k === "vendi") {
            r.t = "Vendita: " + it.n + (q > 1 ? " ×" + q : ""); r.item = it;
            if ((inv[it.id] || 0) < q) { r.ok = false; r.t += " (non ne hai abbastanza)"; }
            else { r.v = Math.floor(it.p / 2) * q; inv[it.id] -= q; }
          } else {
            r.t = "Usato: " + it.n + (q > 1 ? " ×" + q : ""); r.item = it;
            if ((inv[it.id] || 0) < q) { r.ok = false; r.t += " (non ne hai abbastanza)"; } else inv[it.id] -= q;
          }
        } else if (k === "missione" || k === "taglia") {
          var tid = (a.match(/\d{5,}/) || [""])[0];
          r.t = (k === "missione" ? "Ricompensa della missione " : "Taglia riscossa ") + tid;
          if (!tid || claims[k + tid]) { r.ok = false; r.t += tid ? ": già incassata" : ": manca il numero del topic"; }
          else { claims[k + tid] = 1; r.pend = { k: k, tid: tid }; pend.push(r); }
        } else if (k === "paga") {
          var pm = a.match(/^([+\-−]?)\s*([\d.]+)\s*(.*)$/);
          r.t = "Movimento dello staff" + (pm && pm[3] ? ": " + pm[3] : "");
          if (!staff || !pm) { r.ok = false; r.t += " (solo lo staff può pagare)"; }
          else r.v = (pm[1] && pm[1] !== "+" ? -1 : 1) * num(pm[2]);
        } else continue;
        rows.push(r);
      }
    });
    function settle() {
      var b = 0;
      rows.forEach(function (r) { if (r.ok) b += r.v; r.bal = b; });
      return { bal: b, inv: inv, rows: rows, months: months, rank: rk2 };
    }
    if (!pend.length) return Promise.resolve(settle());
    return Promise.all(pend.map(function (r) {
      var get = r.pend.k === "missione" ? missionInfo(r.pend.tid) : bountyInfo(r.pend.tid);
      return get.then(function (x) {
        if (!x) { r.ok = false; r.t += ": topic non trovato"; return; }
        if (r.pend.k === "missione") {
          r.t = "Missione «" + x.title + "» (rango " + x.rango + ")";
          var inside = x.party.some(function (n) { return norm(n) === norm(c.nome) || norm(n).indexOf(norm(c.nome).split(" ")[0]) === 0; });
          if (x.state !== "completata") { r.ok = false; r.t += ": non ancora completata"; }
          else if (!inside) { r.ok = false; r.t += ": " + c.nome + " non era iscritto"; }
          else r.v = x.reward;
        } else {
          r.t = "Taglia su " + x.nome;
          if (x.state !== "catturato" || norm(x.by).indexOf(norm(c.nome).split(" ")[0]) < 0) { r.ok = false; r.t += ": la cattura non è registrata a nome di " + c.nome; }
          else r.v = x.taglia;
        }
      });
    })).then(settle);
  }
  function balanceOf(c) {
    if (OFF || !c) return Promise.resolve(null);
    var k = "bal:" + c.tid, s = store.get(k, 18e4);
    if (s) return Promise.resolve(s);
    return Promise.all([banks(), loadData()]).then(function (x) {
      var row = contoRow(x[0], c);
      if (!row) return null;
      return allPosts(row.tid).then(function (tp) { return ledger(x[1], c, tp, row.uid); }).then(function (L) {
        var o = { bal: L.bal, inv: L.inv, tid: row.tid, rank: L.rank, stip: !!L.months[monthKey(new Date())] };
        store.set(k, o);
        return o;
      });
    }).catch(function () { return null; });
  }
  /* scrivere nella risposta: qui se c'è la risposta veloce, altrimenti nella pagina del topic */
  function prefill(tid, text) {
    var here = param("t") === String(tid), ta = $('form[name=REPLIER] textarea[name=Post]') || $("textarea[name=Post]");
    if (here && ta) { closeModal(); insertAt(ta, text); ta.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    location.href = BASE + "/?t=" + tid + "#nd-ins=" + encodeURIComponent(text);
  }
  function takePrefill() {
    var m = location.hash.match(/nd-ins=([^&]+)/), tm = location.hash.match(/nd-title=([^&]+)/);
    if (!m && !tm) return;
    var ta = $('form[name=REPLIER] textarea[name=Post]') || $("textarea[name=Post]");
    if (m && ta) { insertAt(ta, decodeURIComponent(m[1])); setTimeout(function () { ta.scrollIntoView({ block: "center" }); }, 300); }
    var ti = $("input[name=TopicTitle]") || $('input[name="TITLE"]');
    if (tm && ti) ti.value = decodeURIComponent(tm[1]);
    history.replaceState(null, "", location.pathname + location.search);
  }
  /* la pagina del Mercato */
  function marketPage(td) {
    var box = el("div", "nd-mkt", '<p class="nd-wait">Apro le bancarelle…</p>');
    var keep = el("div", "nd-raw"); keep.hidden = true;
    while (td.firstChild) keep.appendChild(td.firstChild);
    td.appendChild(box); td.appendChild(keep); td.classList.add("nd-archtd");
    var u = me();
    Promise.all([loadAll(), u ? registry() : Promise.resolve(null)]).then(function (x) {
      var D = x[0], reg = x[1], mine = reg && u ? reg.byUser[u.id] || [] : [];
      var groups = [["Armi", [1, 2, 26]], ["Protezioni e abiti", [3, 4, 5, 6, 28]], ["Strumenti e sigilli", [7, 8, 13, 14, 21, 22]], ["Viaggio e cure", [9, 10]], ["Cibo e svago", [11, 12, 19, 20]],
        ["Vita al villaggio", [15, 17, 18]], ["Tesori e reliquie", [16, 23, 24, 25, 27]]];
      box.innerHTML = '<div class="nd-mkt-h"><div><small class="nd-lab">両 /// Banco dei Ryō</small><h2>Il Mercato</h2><p>' + D.items.length + " oggetti illustrati. Si compra dal proprio conto con <code>[compra SI-001 x10]</code>; si rivende a metà prezzo. Gli oggetti che non sono in vendita arrivano con missioni, eventi e premi.</p></div>" +
        '<div class="nd-mkt-pg"><small>Compri per</small><div class="nd-mkt-who"><p class="nd-wait">' + (u ? "Cerco i tuoi conti…" : "Entra nel forum per comprare.") + "</p></div></div></div>" +
        '<div class="nd-arch-bar"><label class="nd-arch-s">' + icon("search") + '<input type="search" placeholder="Cerca un oggetto…"></label>' +
        chips("g", groups.map(function (g, i) { return [String(i), g[0]]; })) + chips("m", [["m", "Al mercato"], ["n", "Mercato nero"], ["x", "Non in vendita"]]) +
        '<select class="nd-arch-sel" data-f="o"><option value="">Ordine del catalogo</option><option value="p">Prezzo crescente</option><option value="-p">Prezzo decrescente</option></select></div>' +
        '<p class="nd-arch-n"></p><div class="nd-mkt-g">' + D.items.map(function (it, i) {
          var col = D.mcols.filter(function (c) { return c.k === it.c; })[0] || { n: "" };
          return '<button type="button" class="nd-it ' + MKT[it.m][1] + '" data-ii="' + i + '" data-c="' + it.c + '">' + sprite(it) + "<b>" + esc(it.n) + "</b><small>" + esc(col.n) + "</small><em>" + (it.p ? ryo(it.p) : MKT[it.m][0]) + "</em></button>";
        }).join("") + "</div>";
      var who = $(".nd-mkt-who", box), cur = null, accounts = [];
      function drawWho() {
        if (!u) return;
        if (!mine.length) { who.innerHTML = '<p>Non hai ancora un ninja approvato.</p>'; return; }
        who.innerHTML = accounts.map(function (a, i) {
          return '<button type="button" class="nd-mkt-acc' + (a === cur ? " on" : "") + '" data-a="' + i + '">' + portrait(a.c, "nd-por nd-por-s") + "<span><b>" + esc(a.c.nome) + "</b><em>" + (a.b ? ryo(a.b.bal) : "nessun conto") + "</em></span></button>";
        }).join("");
      }
      Promise.all(mine.map(function (r) { return sheet(r.tid); })).then(function (cs) {
        return Promise.all(cs.filter(Boolean).map(function (c) { return balanceOf(c).then(function (b) { return { c: c, b: b }; }); }));
      }).then(function (acc) { accounts = acc || []; cur = accounts.filter(function (a) { return a.b; })[0] || accounts[0] || null; drawWho(); });
      who.addEventListener("click", function (e) { var b = e.target.closest(".nd-mkt-acc"); if (b) { cur = accounts[+b.getAttribute("data-a")]; drawWho(); } });
      var inp = $("input", box), sel = $(".nd-arch-sel", box), grid = $(".nd-mkt-g", box);
      function apply() {
        var q = norm(inp.value), g = chipVal(box, "g"), mk = chipVal(box, "m"), cs = g ? groups[+g][1] : null, n = 0;
        var btns = $$(".nd-it", grid);
        btns.forEach(function (b) {
          var it = D.items[+b.getAttribute("data-ii")];
          var ok = (!cs || cs.indexOf(it.c) >= 0) && (!mk || it.m === mk) && (!q || norm(it.n + " " + it.e).indexOf(q) >= 0);
          b.style.display = ok ? "" : "none"; if (ok) n++;
        });
        if (sel.value) btns.sort(function (a, b) { var pa = D.items[+a.getAttribute("data-ii")].p || 1e9, pb = D.items[+b.getAttribute("data-ii")].p || 1e9; return sel.value === "p" ? pa - pb : (pb % 1e9) - (pa % 1e9); }).forEach(function (b) { grid.appendChild(b); });
        else btns.sort(function (a, b) { return +a.getAttribute("data-ii") - +b.getAttribute("data-ii"); }).forEach(function (b) { grid.appendChild(b); });
        $(".nd-arch-n", box).textContent = n + " oggetti";
      }
      inp.addEventListener("input", apply); sel.addEventListener("change", apply); bindChips(box, apply); apply();
      grid.addEventListener("click", function (e) {
        var b = e.target.closest(".nd-it");
        if (!b) return;
        var it = D.items[+b.getAttribute("data-ii")], buy = "";
        if (it.p && it.m !== "x") {
          if (!u) buy = "<p>Entra nel forum per comprare.</p>";
          else if (!cur) buy = "<p>Ti serve un ninja approvato e un conto nel Banco dei Ryō.</p>";
          else if (!cur.b) buy = '<p><b>' + esc(cur.c.nome) + '</b> non ha ancora un conto.</p><a class="nd-btn" href="' + BASE + "/?act=Post&CODE=00&f=" + S.banco + "#nd-title=" + encodeURIComponent("Conto · " + cur.c.nome) + "&nd-ins=" + encodeURIComponent("#conto\nPersonaggio: " + cur.c.nome + "\n[stipendio]") + '">' + icon("plus") + " Apri il conto</a>";
          else buy = '<label>Quantità <input type="number" class="nd-buy-q" min="1" max="99" value="1"></label><span class="nd-buy-t">' + ryo(it.p) + '</span><button type="button" class="nd-btn nd-buy-go">' + icon("coin") + " Compra per " + esc(cur.c.nome.split(" ")[0]) + "</button>" +
            '<small>Saldo: ' + ryo(cur.b.bal) + "</small>";
        }
        var m = itemModal(D, it, buy), q = $(".nd-buy-q", m);
        if (q) {
          q.addEventListener("input", function () { var n = Math.max(1, Math.min(99, +q.value || 1)); $(".nd-buy-t", m).textContent = ryo(it.p * n); $(".nd-buy-go", m).disabled = it.p * n > cur.b.bal; });
          $(".nd-buy-go", m).disabled = it.p > cur.b.bal;
          $(".nd-buy-go", m).onclick = function () { prefill(cur.b.tid, "[compra " + it.id + " x" + Math.max(1, Math.min(99, +q.value || 1)) + "] " + it.n); };
        }
      });
    }).catch(function (e) { box.innerHTML = '<p class="nd-wait">Il mercato è chiuso (' + esc(e.message) + ").</p>"; });
  }
  /* la pagina di un conto */
  function contoPage(t, posts) {
    var first = posts[0], c0 = null;
    var ftxt = first && first.td ? textLines(first.td).join("\n") : "";
    var name = (ftxt.match(/personaggio\s*:\s*([^\n]+)/i) || [])[1] || (($(".mback_center h1", t) || $(".mtitle h1", t) || {}).textContent || "").replace(/^conto\s*[·:\-–]?\s*/i, "");
    var box = el("section", "nd-conto", '<p class="nd-wait">Faccio i conti…</p>');
    var hd = $(".nd-th", t);
    t.insertBefore(box, hd ? hd.nextSibling : t.firstChild);
    Promise.all([registry(), loadAll()]).then(function (x) {
      var reg = x[0], D = x[1], row = reg.list.filter(function (r) { return norm(r.title) === norm(name.trim()) || norm(r.title).indexOf(norm(name.trim())) === 0; })[0];
      if (!row) { box.innerHTML = '<p class="nd-wait">Non trovo nel Registro un personaggio di nome «' + esc(name.trim()) + '». Scrivi nel primo messaggio <code>Personaggio: Nome Cognome</code>.</p>'; return; }
      return sheet(row.tid).then(function (c) {
        c0 = c;
        return allPosts(param("t"), 1).then(function (tp) { return ledger(D, c, tp, first ? first.uid : ""); }).then(function (L) {
          store.set("bal:" + c.tid, { bal: L.bal, inv: L.inv, tid: param("t"), rank: L.rank, stip: !!L.months[monthKey(new Date())] });
          var now = new Date(), got = L.months[monthKey(now)], items = Object.keys(L.inv).filter(function (k) { return L.inv[k] > 0; });
          box.innerHTML = '<div class="nd-conto-h">' + portrait(c, "nd-por nd-por-pc") + '<div><small class="nd-lab">両 /// conto di</small><h2>' + esc(c.nome) + "</h2><span>" + esc(L.rank) + " · stipendio " + ryo(D.eco.stip[L.rank] || 0) + " al mese</span></div>" +
            '<div class="nd-conto-b"><small>Saldo</small><b>' + ryo(L.bal) + "</b></div></div>" +
            '<div class="nd-conto-a"><button type="button" class="nd-btn" data-ins="[stipendio]"' + (got ? " disabled" : "") + ">" + icon("coin") + (got ? " Stipendio di " + MESI[now.getMonth()] + " ritirato" : " Ritira lo stipendio di " + MESI[now.getMonth()]) + "</button>" +
            (T.mercato ? '<a class="nd-btn nd-btn-o" href="/?t=' + T.mercato + '">' + icon("bag") + " Vai al Mercato</a>" : "") +
            '<button type="button" class="nd-btn nd-btn-o" data-ins="[missione NUMERO DEL TOPIC]">' + icon("kunai") + " Incassa una missione</button></div>" +
            '<h3 class="nd-bg-h"><span>袋</span>Borsello</h3><div class="nd-inv">' + (items.length ? items.map(function (k) {
              var it = D.items.filter(function (i) { return i.id === k; })[0];
              return it ? '<button type="button" class="nd-inv-i" data-pop="oggetto" data-name="' + esc(it.id) + '">' + sprite(it) + "<b>" + esc(it.n) + "</b><em>×" + L.inv[k] + "</em></button>" : "";
            }).join("") : '<p class="nd-empty">Il borsello è vuoto.</p>') + "</div>" +
            '<h3 class="nd-bg-h"><span>帳</span>Libro mastro</h3><div class="nd-tw"><table class="nd-tab nd-ledger"><tr><th>Quando</th><th>Voce</th><th>Movimento</th><th>Saldo</th></tr>' +
            L.rows.map(function (r) { return '<tr class="' + (r.ok ? "" : "nd-ko") + '"><td>' + esc(r.when || "—") + "</td><td>" + esc(r.t) + (r.edited ? ' <em class="nd-edit-f">modificato</em>' : "") + "</td><td>" + (r.ok && r.v ? (r.v > 0 ? "+" : "−") + ryo(Math.abs(r.v)) : r.ok ? "—" : "non valido") + "</td><td>" + ryo(r.bal) + "</td></tr>"; }).join("") + "</table></div>" +
            '<p class="nd-conto-n">Il saldo si calcola da solo leggendo i messaggi del conto. Le righe «non valide» non contano. Le correzioni si fanno con un nuovo messaggio, non modificando quelli vecchi.</p>';
          box.addEventListener("click", function (e) { var b = e.target.closest("[data-ins]"); if (b) prefill(param("t"), b.getAttribute("data-ins")); });
        });
      });
    }).catch(function (e) { box.innerHTML = '<p class="nd-wait">' + esc(e.message) + "</p>"; });
  }

  /* ---------- i Punti Nindō: la tessera fuori dal gioco di ogni giocatore ---------- */
  var PNTAG = /\[(pn|riscatta|rimborso)(?:[  ]+([^\[\]]*?))?[  ]*\]/gi;
  function tesseraRow(rows, nick) {
    var n = norm(nick);
    return rows.filter(function (r) { var t = norm(r.title); return /^tessera/.test(t) && t.replace(/^tessera\s*[·:\-–]?\s*/, "") === n; })[0] || null;
  }
  function pnLedger(D, tp, ownerUid) {
    var bal = 0, rows = [], owned = [];
    tp.posts.forEach(function (p) {
      var staff = isStaff(p), mine = p.uid === ownerUid, m;
      PNTAG.lastIndex = 0;
      while ((m = PNTAG.exec(p.text))) {
        var k = m[1].toLowerCase(), a = (m[2] || "").trim(), r = { t: "", v: 0, ok: true, when: p.when, edited: p.edited };
        if (k === "pn" || k === "rimborso") {
          var pm = a.match(/^([+\-−]?)\s*(\d+)\s*(.*)$/);
          r.t = (k === "rimborso" ? "Rimborso" : "Punti") + (pm && pm[3] ? ": " + pm[3] : "");
          if (!staff || !pm) { r.ok = false; r.t += " (solo lo staff assegna i punti)"; }
          else r.v = (pm[1] && pm[1] !== "+" ? -1 : 1) * +pm[2];
        } else {
          var pp = a.split(/\s+per\s+/i), pr = findIn(D.premi, pp[0], "n");
          r.t = "Premio: " + (pr ? pr.n : pp[0]) + (pp[1] ? " per " + pp[1] : "");
          if (!mine && !staff) { r.ok = false; r.t += " (non è la tua tessera)"; }
          else if (!pr) { r.ok = false; r.t += " (premio sconosciuto)"; }
          else if (!pr.pn) { r.ok = false; r.t += " (non si compra: solo eventi)"; }
          else if (bal < pr.pn) { r.ok = false; r.t += " (punti insufficienti)"; }
          else { r.v = -pr.pn; owned.push({ p: pr, pg: pp[1] || "" }); }
        }
        if (r.ok) bal += r.v;
        r.bal = bal;
        rows.push(r);
      }
    });
    return { bal: bal, rows: rows, owned: owned };
  }
  function pointsOf(nick) {
    if (OFF || !nick) return Promise.resolve(null);
    var k = "pn:" + norm(nick), s = store.get(k, 18e4);
    if (s) return Promise.resolve(s);
    return Promise.all([banks(), loadData()]).then(function (x) {
      var row = tesseraRow(x[0], nick);
      if (!row) return null;
      return allPosts(row.tid).then(function (tp) { var L = pnLedger(x[1], tp, row.uid); var o = { bal: L.bal, tid: row.tid }; store.set(k, o); return o; });
    }).catch(function () { return null; });
  }
  function tesseraPage(t, posts) {
    var first = posts[0], nick = (($(".mback_center h1", t) || $(".mtitle h1", t) || {}).textContent || "").replace(/^tessera\s*[·:\-–]?\s*/i, "").trim();
    var box = el("section", "nd-conto nd-tessera", '<p class="nd-wait">Conto i punti…</p>'), hd = $(".nd-th", t);
    t.insertBefore(box, hd ? hd.nextSibling : t.firstChild);
    loadAll().then(function (D) {
      return allPosts(param("t"), 1).then(function (tp) {
        var L = pnLedger(D, tp, first ? first.uid : "");
        store.set("pn:" + norm(nick), { bal: L.bal, tid: param("t") });
        box.innerHTML = '<div class="nd-conto-h"><span class="nd-pn-k">道</span><div><small class="nd-lab">Tessera del giocatore /// fuori dal gioco</small><h2>' + esc(nick) + "</h2><span>Punti Nindō: si guadagnano giocando, si spendono in premi</span></div>" +
          '<div class="nd-conto-b nd-pn-b"><small>Punti Nindō</small><b>' + L.bal + " PN</b></div></div>" +
          '<div class="nd-conto-a">' + (T.premi ? '<a class="nd-btn" href="/?t=' + T.premi + '">' + icon("star") + " Scegli un premio</a>" : "") + "</div>" +
          (L.owned.length ? '<h3 class="nd-bg-h"><span>賞</span>Premi riscattati</h3><div class="nd-bg-pills">' + L.owned.map(function (o) { return '<span class="nd-w nd-pill nd-pill-p" role="button" data-pop="premio" data-name="' + esc(o.p.n) + '"><span>賞</span><small>' + esc(o.pg || "Premio") + "</small><b>" + esc(o.p.n) + "</b></span>"; }).join("") + "</div>" : "") +
          '<div class="nd-pn-cols"><div><h3 class="nd-bg-h"><span>得</span>Come si guadagnano</h3><ul class="nd-pn-l">' + D.pn.guadagno.map(function (g) { return "<li><span>" + esc(g[0]) + "</span><b>+" + g[1] + "</b></li>"; }).join("") + "</ul></div>" +
          '<div><h3 class="nd-bg-h"><span>使</span>Come si spendono</h3><ul class="nd-pn-l">' + D.pn.spese.map(function (g) { return "<li><span>" + esc(g[0]) + "</span><b>" + (typeof g[1] === "number" ? g[1] : esc(g[1])) + "</b></li>"; }).join("") + "</ul></div></div>" +
          '<h3 class="nd-bg-h"><span>帳</span>Movimenti</h3><div class="nd-tw"><table class="nd-tab nd-ledger"><tr><th>Quando</th><th>Voce</th><th>Punti</th><th>Saldo</th></tr>' +
          (L.rows.length ? L.rows.map(function (r) { return '<tr class="' + (r.ok ? "" : "nd-ko") + '"><td>' + esc(r.when || "—") + "</td><td>" + esc(r.t) + "</td><td>" + (r.ok ? (r.v > 0 ? "+" : "") + r.v : "non valido") + "</td><td>" + r.bal + "</td></tr>"; }).join("") : '<tr><td colspan="4" class="nd-empty">Ancora nessun movimento.</td></tr>') + "</table></div>" +
          '<p class="nd-conto-n">Lo staff assegna i punti con <code>[pn +5 motivo]</code>. Per riscattare un premio si scrive <code>[riscatta Nome del premio per Nome del ninja]</code>: i requisiti del premio valgono sempre, e lo staff può rimborsare con <code>[rimborso +60 motivo]</code>.</p>';
      });
    }).catch(function (e) { box.innerHTML = '<p class="nd-wait">' + esc(e.message) + "</p>"; });
  }

  /* ---------- la giocata: chakra, stamina, tiri e jutsu ---------- */
  var TAG = /\[(tiro|jutsu|resisti|chakra|stamina|ferita|orologio|respiro|pg|abilit[aà]|premio|oggetto)(?:[  ]+([^\[\]]*?))?[  ]*\]/gi;
  var TAGQ = /\[(tiro|jutsu|resisti|chakra|stamina|ferita|orologio|respiro|pg|abilit[aà]|premio|oggetto)\b/i;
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
      var sheetInfo = j ? [j.r ? "rango " + j.r : "", j.act ? ACT[j.act].n : "", j.t, "costo " + j.cost + " " + j.res].filter(Boolean).join(" · ") : "";
      var card = '<span class="nd-w nd-jt' + (j ? "" : " nd-jt-free") + '" role="button" tabindex="0" data-pop="jutsu" data-name="' + esc(j ? j.n : nm) + '" data-g="' + esc(rank) + '" data-sheet="' + esc(sheetInfo) + '" title="Apri la scheda del jutsu"><span class="nd-rk nd-rk-' + (rank || "x") + '">' + (rank || "?") + "</span>" +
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
    if (kind === "abilita" || kind === "abilità" || kind === "premio") {
      var isP = kind === "premio";
      return '<span class="nd-w nd-pill nd-pill-' + (isP ? "p" : "a") + '" role="button" tabindex="0" data-pop="' + (isP ? "premio" : "abilita") + '" data-name="' + esc(args || "") + '"><span>' + (isP ? "賞" : "技") + "</span><small>" + (isP ? "Premio" : "Abilità") + "</small><b>" + esc(args || "") + "</b></span>";
    }
    if (kind === "oggetto") {
      var D = ctx.D, it = D ? findItem(D, args || "") : null, eff = "";
      if (it && it.a) {
        if (it.a.stamina) { spend(p, "stamina", -it.a.stamina); eff = costHTML("stamina", -it.a.stamina, 0, it.n); }
        if (it.a.chakra) { spend(p, "chakra", -it.a.chakra); eff += costHTML("chakra", -it.a.chakra, 0, it.n); }
      }
      return '<span class="nd-w nd-pill nd-pill-o" role="button" tabindex="0" data-pop="oggetto" data-name="' + esc(it ? it.id : args || "") + '">' + (it ? sprite(it, "nd-it-xs") : "<span>品</span>") + "<small>Oggetto</small><b>" + esc(it ? it.n : args || "") + "</b>" + eff + "</span>";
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
    var ctx = { p: p, c: post.c, id: post.id, i: 0, g: g, D: g.D };
    if (!post.td) return;
    if (!live) {
      var t = post.td.textContent, m;
      TAG.lastIndex = 0;
      while ((m = TAG.exec(t))) { applyTag(m[1], m[2], ctx); ctx.i++; }
    } else {
      var walker = d.createTreeWalker(post.td, NodeFilter.SHOW_TEXT, null), nodes = [], n;
      while ((n = walker.nextNode())) if (TAGQ.test(n.nodeValue)) nodes.push(n);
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
    post.tags = ctx.i;
    if (live) immersive(post);
  }
  /* il messaggio di gioco: capolettera, ornamento finale, timbro se modificato */
  function immersive(post) {
    var td = post.td;
    td.classList.add("nd-ig");
    var walker = d.createTreeWalker(td, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return n.parentNode.closest(".nd-w,.nd-bq,.nd-pre,a,code") ? NodeFilter.FILTER_REJECT : /\S/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP; } });
    var first = walker.nextNode();
    if (first) {
      var m = first.nodeValue.match(/^(\s*)([«"“'(\-—–]*)([A-Za-zÀ-ÿ])/);
      if (m) {
        var cap = d.createElement("span");
        cap.className = "nd-cap";
        cap.textContent = m[3];
        var rest = first.nodeValue.slice(m[0].length);
        var pre = d.createTextNode(m[1] + m[2]);
        first.nodeValue = rest;
        first.parentNode.insertBefore(pre, first);
        first.parentNode.insertBefore(cap, first);
      }
    }
    if (!$(".nd-orn", td)) td.appendChild(el("div", "nd-orn", "<span>忍</span>"));
    if (post.edited && post.tags) {
      td.classList.add("nd-edited");
      td.insertBefore(el("div", "nd-edit-st", icon("clock") + "<b>Modificato dopo l'invio</b><span>" + esc(post.edited) + "</span><small>I dadi dipendono dal numero del messaggio e dalla posizione dei tag: chi cambia i tag cambia il tiro. Lo staff controlla questi messaggi.</small>"), td.firstChild);
      $$(".nd-roll", td).forEach(function (r) { r.classList.add("nd-roll-ed"); });
    }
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
      when: (($(".when", li) || {}).textContent || "").replace(/Inviato il/i, "").trim(), tools: $(".mini_buttons.rt", li), edited: editedOf(li)
    };
  }
  /* ForumFree scrive in fondo al messaggio chi l'ha modificato e quando */
  function editedOf(li) {
    var e = $(".edit", li);
    if (e) return e.textContent.replace(/\s+/g, " ").trim();
    var found = "";
    $$("td span, td div, td em, td i, td small", li).some(function (x) { var t = x.textContent.trim(); if (/^(edited by|modificato da)\b/i.test(t) && t.length < 120) { found = t; return true; } return false; });
    return found;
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
    bindPopups(t);
    var mk = posts[0] && st === 0 && posts[0].td ? archiveMarker(posts[0].td) : null;
    if (mk && mk.k === "archivio" && ARCH[mk.v] && (sec === S.codex || sec === S.manuale)) {
      H.classList.add("nd-archpage");
      archivePage(mk.v, posts[0].td);
      slimCard(posts[0], "Archivio curato da");
      posts.slice(1).forEach(accountCard);
      return;
    }
    if (mk && mk.k === "mercato" && sec === S.banco) {
      H.classList.add("nd-archpage");
      marketPage(posts[0].td);
      slimCard(posts[0], "Bancarella di");
      posts.slice(1).forEach(accountCard);
      return;
    }
    if (sec === S.banco && posts.length && mk && mk.k === "punti") { tesseraPage(t, posts); posts.forEach(accountCard); return; }
    if (sec === S.banco && posts.length) { contoPage(t, posts); posts.forEach(accountCard); return; }
    if (sec === S.missioni) { missionHead(t); posts.forEach(accountCard); return; }
    if (sec === S.ricercati) { bountyHead(t); posts.forEach(accountCard); return; }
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
          if (sec === S.approvate) balanceOf(c).then(function (bl) {
            if (!bl) return;
            var pools = $(".nd-bg-pools", p.td), old = $(".nd-pool.r", pools);
            var html = '<a class="nd-pool r" href="/?t=' + bl.tid + '"><b>' + ryo(bl.bal).replace(" ryō", "") + "</b><span>Ryō</span><small>nel conto</small></a>";
            if (old) old.outerHTML = html; else if (pools) pools.insertAdjacentHTML("beforeend", html);
          });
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
    Promise.all([registry(), loadAll().catch(function () { return null; })]).then(function (x) {
      var reg = x[0];
      g.D = x[1];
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

  /* ---------- profilo: la tessera del giocatore e i suoi ninja ---------- */
  function profilePage() {
    var pr = $(".profile");
    if (!/act=Profile/i.test(location.search) || !pr) return;
    H.classList.add("nd-p-profile");
    var left = $(".skin_tbl > .left", pr), nick = (($(".nick", pr) || {}).textContent || "").trim(), mid = param("MID");
    var group = (($(".profile-group dd", pr) || {}).textContent || "").trim(), posts = (($(".profile-posts dd", pr) || {}).textContent || "").trim(), joined = (($(".profile-joined dd", pr) || {}).textContent || "").trim();
    var hd = el("section", "nd-prof-h", '<span class="nd-prof-k" aria-hidden="true">' + esc(nick.charAt(0)) + "</span>" +
      '<div><small class="nd-lab">Tessera del giocatore /// n. ' + esc(mid) + "</small><h1>" + esc(nick) + '</h1><span class="nd-tags">' + (group ? "<em>" + esc(group) + "</em>" : "") + (posts ? "<em>" + esc(posts) + " messaggi</em>" : "") + (joined ? "<em>dal " + esc(joined) + "</em>" : "") + "</span></div>");
    pr.parentNode.insertBefore(hd, pr);
    if (left) {
      var av = $(".avatar img", left);
      if (av) hd.insertBefore(el("span", "nd-prof-av", '<img src="' + esc(av.getAttribute("src")) + '" alt="">'), hd.firstChild);
    }
    var box = el("section", "nd-prof-pg", '<h2 class="nd-bg-h"><span>録</span>I suoi ninja</h2><div class="nd-prof-l"><p class="nd-wait">Apro il Registro…</p></div>');
    pr.parentNode.insertBefore(box, pr.nextSibling);
    registry().then(function (reg) {
      var mine = reg.byUser[mid] || [];
      var l = $(".nd-prof-l", box);
      if (!mine.length) { l.innerHTML = '<p class="nd-empty">Nessun ninja approvato, per ora.</p>'; return; }
      Promise.all(mine.map(function (x) { return sheet(x.tid); })).then(function (cs) {
        l.innerHTML = cs.filter(Boolean).map(miniCard).join("");
        cs.filter(Boolean).forEach(function (c) { balanceOf(c).then(function (b) { var e = $('.nd-mini[href$="t=' + c.tid + '"] .nd-mini-p', l); if (e && b) e.insertAdjacentHTML("beforeend", '<em class="r">' + ryo(b.bal) + "</em>"); }); });
      });
    });
    /* le schede del profilo diventano bottoni */
    $$("ul.tabs li", pr).forEach(function (li) { li.classList.add("nd-ptab"); });
  }
  /* ---------- scrivere: borsa ninja e anteprima senza dadi ---------- */
  function postPage() {
    H.classList.add("nd-p-post");
    var f = param("f");
    if (isGame(f) || f === S.missioni || f === S.banco || f === S.ricercati) toolbox(null);
    var root = $(".container") || d.body, walker = d.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { return n.parentNode.closest("form,textarea,script,style,.nd-tb") ? NodeFilter.FILTER_REJECT : TAGQ.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP; }
    }), nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var span = d.createElement("span");
      span.innerHTML = esc(node.nodeValue).replace(TAG, function (all, k) {
        return '<span class="nd-w nd-prev">' + icon(/tiro|resisti|jutsu/i.test(k) ? "dice" : "seal") + "<b>" + esc(all) + "</b><small>" + (/tiro|resisti/i.test(k) || /tiro/.test(all) ? "i dadi si tirano solo all'invio" : "si applica all'invio") + "</small></span>";
      });
      node.replaceWith.apply(node, Array.prototype.slice.call(span.childNodes));
    });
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
    var run = OFF ? [] : [homePage, forumPage, topicPage, profilePage];
    if (!OFF && /[?&]act=Post/i.test(location.search)) run.push(postPage);
    run.push(takePrefill);
    if (OFF) run.push(function () { $$('.nd-mw a[href^="/"]').forEach(function (a) { a.href = BASE + a.getAttribute("href"); }); });
    run.forEach(function (fn) { try { fn(); } catch (e) { if (W.console) console.warn("Nindō", e); } });
    H.classList.add("nd-ready");
  }
  ND.registry = registry;
  ND.sheet = sheet;
  ND.refresh = function () { store.wipe("sh:"); store.del("reg"); location.reload(); };
  ready(start);
})();
