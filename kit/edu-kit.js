/* EduKit — the shared layer every game on the site loads.
 *  - Family players: pick your avatar (optional 4-digit PIN), shared by every game on this site
 *  - Read aloud: tap 🔊, then tap any text to hear it (Hebrew or English); games can call EduKit.say()
 *  - Awards: EduKit.award({game,id,title,icon}) collects trophies per player; cross-game awards too
 *  - Playtime: counts visible minutes per player per game per day
 * Everything stays on this device (localStorage). No accounts, no network.
 */
(function () {
  "use strict";
  if (window.EduKit) return;
  var KEY = "edu-kit-v1";
  var me = document.currentScript && document.currentScript.src;
  var BASE = me ? me.replace(/kit\/edu-kit\.js.*$/, "") : "/";
  var GAME = detectGame();
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // which page this is, relative to the site root: "hub" for the main menu, else the game's folder
  function detectGame() {
    var rel = location.href.split(/[?#]/)[0].replace(/index\.html$/, "");
    rel = rel.indexOf(BASE) === 0 ? rel.slice(BASE.length) : location.pathname.replace(/^\//, "");
    if (!rel) return "hub";
    var m = rel.match(/^(?:games|workshop)\/([^/]+)\//);
    return m ? m[1] : rel.split("/")[0];
  }

  // ---------- storage ----------
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch (e) {} return { v: 1, players: [], current: null, awards: {}, time: {}, prefs: {} }; }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  addEventListener("storage", function (e) { if (e.key === KEY) { S = load(); paintDock(); } });
  function player() { return S.players.filter(function (p) { return p.id === S.current; })[0] || null; }
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

  var AVATARS = ["🦊", "🐼", "🦁", "🐸", "🐙", "🦄", "🐯", "🐧", "🐨", "🦖", "🚀", "⚽", "🎨", "🐬", "🦉", "🐝"];
  var COLORS = ["#F0641E", "#5B4BC4", "#2E8B57", "#1F7A9E", "#C0392B", "#B7791F", "#A6567D", "#3D8BFF"];

  // ---------- players ----------
  function addPlayer(name, avatar, grade, pin) {
    var p = { id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: String(name).trim().slice(0, 20), avatar: avatar, grade: grade === "" || grade == null ? null : Number(grade), pin: pin ? String(pin) : "", color: COLORS[S.players.length % COLORS.length], created: Date.now() };
    S.players.push(p); S.current = p.id; save(); paintDock(); return p;
  }
  function login(id, pin) {
    var p = S.players.filter(function (x) { return x.id === id; })[0]; if (!p) return false;
    if (p.pin && String(pin) !== p.pin) return false;
    S.current = id; save(); paintDock(); emit("login", p); return true;
  }
  function logout() { S.current = null; save(); paintDock(); emit("logout"); }
  function removePlayer(id) { S.players = S.players.filter(function (p) { return p.id !== id; }); delete S.awards[id]; delete S.time[id]; if (S.current === id) S.current = null; save(); paintDock(); }

  // ---------- events ----------
  var listeners = {};
  function on(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); }
  function emit(ev, data) { (listeners[ev] || []).forEach(function (f) { try { f(data); } catch (e) {} }); }

  // ---------- awards ----------
  var META = [
    { id: "meta-first", icon: "🌱", title: "צעד ראשון", test: function (s) { return s.games >= 1; } },
    { id: "meta-explorer", icon: "🧭", title: "חוקר/ת – 3 משחקים שונים", test: function (s) { return s.games >= 3; } },
    { id: "meta-allworlds", icon: "🌍", title: "כל העולמות – 5 משחקים", test: function (s) { return s.games >= 5; } },
    { id: "meta-streak3", icon: "🔥", title: "3 ימים ברצף", test: function (s) { return s.streak >= 3; } },
    { id: "meta-streak7", icon: "🌟", title: "שבוע ברצף", test: function (s) { return s.streak >= 7; } },
    { id: "meta-30min", icon: "⏱️", title: "חצי שעה של למידה", test: function (s) { return s.minutes >= 30; } },
    { id: "meta-3h", icon: "🏅", title: "3 שעות של למידה", test: function (s) { return s.minutes >= 180; } },
    { id: "meta-collector", icon: "🏆", title: "אספן/ית – 10 פרסים", test: function (s) { return s.awards >= 10; } }
  ];
  function award(a) {
    var p = player(); if (!p || !a || !a.id) return false;
    var list = S.awards[p.id] = S.awards[p.id] || [];
    var game = a.game || GAME, key = game + ":" + a.id;
    if (list.some(function (x) { return x.key === key; })) return false;
    list.push({ key: key, game: game, title: String(a.title || a.id).slice(0, 60), icon: String(a.icon || "🏅").slice(0, 8), at: Date.now() });
    save(); toastAward(list[list.length - 1]); emit("award", list[list.length - 1]);
    if (game !== "kit") checkMeta();
    return true;
  }
  function stats(pid) {
    pid = pid || S.current; var t = S.time[pid] || {}, games = 0, minutes = 0, days = {};
    Object.keys(t).forEach(function (g) { if (g === "hub") return; var any = false; Object.keys(t[g]).forEach(function (d) { minutes += t[g][d] / 60; days[d] = 1; if (t[g][d] >= 30) any = true; }); if (any) games++; });
    var streak = 0, d = new Date();
    for (var i = 0; i < 400; i++) { var k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); if (days[k]) streak++; else if (i > 0) break; d.setDate(d.getDate() - 1); }
    return { games: games, minutes: Math.round(minutes), streak: streak, awards: (S.awards[pid] || []).filter(function (a) { return a.game !== "kit"; }).length, days: Object.keys(days).length };
  }
  function checkMeta() { var s = stats(); META.forEach(function (m) { if (m.test(s)) award({ game: "kit", id: m.id, title: m.title, icon: m.icon }); }); }
  // games inside frames (e.g. Game Workshop) or older games can post {source:"edu-game", type:"award", ...}
  addEventListener("message", function (e) { var d = e.data; if (d && d.source === "edu-game" && d.type === "award") award({ game: d.game, id: d.id, title: d.title, icon: d.icon }); });

  // ---------- playtime ----------
  var lastTick = Date.now();
  setInterval(function () {
    var now = Date.now(), dt = Math.min(20, (now - lastTick) / 1000); lastTick = now;
    var p = player(); if (!p || document.hidden) return;
    var g = (S.time[p.id] = S.time[p.id] || {})[GAME] = (S.time[p.id][GAME] || {});
    g[today()] = (g[today()] || 0) + dt; save();
    if (Math.random() < .1) checkMeta();
  }, 15000);
  document.addEventListener("visibilitychange", function () { lastTick = Date.now(); });

  // ---------- read aloud ----------
  var voices = [];
  function loadVoices() { try { voices = speechSynthesis.getVoices(); } catch (e) { voices = []; } }
  if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.addEventListener && speechSynthesis.addEventListener("voiceschanged", loadVoices); }
  function voiceFor(lang) { return voices.filter(function (v) { return v.lang.toLowerCase().indexOf(lang) === 0 || (lang === "he" && /^iw/i.test(v.lang)); })[0] || null; }
  function canSay(lang) { return !!voiceFor(lang || "he"); }
  function say(text, opts) {
    opts = opts || {}; text = String(text || "").replace(/\s+/g, " ").trim(); if (!text) return Promise.resolve(false);
    var lang = opts.lang || (/[֐-׿]/.test(text) ? "he" : "en");
    var v = voiceFor(lang); if (!v) return Promise.resolve(false);
    try { speechSynthesis.cancel(); } catch (e) {}
    return new Promise(function (res) {
      var u = new SpeechSynthesisUtterance(text.slice(0, 600)); u.voice = v; u.lang = v.lang; u.rate = opts.rate || (S.prefs.slow ? .75 : .92);
      u.onend = function () { res(true); }; u.onerror = function () { res(false); };
      speechSynthesis.speak(u);
    });
  }
  var readMode = false, lastEl = null;
  function setReadMode(on) {
    readMode = on; document.documentElement.classList.toggle("ek-reading", on);
    var b = document.getElementById("ek-read"); if (b) b.setAttribute("aria-pressed", String(on));
    if (on) { var ok = canSay("he") || canSay("en"); hint(ok ? "מצב הקראה: געו בטקסט כדי לשמוע אותו" : "אין במכשיר קול להקראה. אפשר להוסיף קול עברית בהגדרות המכשיר."); }
    else { try { speechSynthesis.cancel(); } catch (e) {} if (lastEl) lastEl.classList.remove("ek-said"); }
  }
  function textTarget(el) {
    while (el && el !== document.body) {
      if (el.closest && el.closest("#ek-dock, #ek-sheet")) return null;
      var t = (el.getAttribute && (el.getAttribute("aria-label") || el.getAttribute("alt"))) || el.innerText || "";
      if (t.trim().length >= 1 && t.length < 600 && (el.childElementCount <= 6 || /^(P|H1|H2|H3|LI|BUTTON|LABEL|SPAN|B|TD)$/.test(el.tagName))) return { el: el, text: t };
      el = el.parentElement;
    }
    return null;
  }
  document.addEventListener("click", function (e) {
    if (!readMode) return;
    var t = textTarget(e.target); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    if (lastEl) lastEl.classList.remove("ek-said"); lastEl = t.el; t.el.classList.add("ek-said");
    say(t.text).then(function () { t.el.classList.remove("ek-said"); });
  }, true);
  // games can mark text to auto-read when it appears: data-say
  var autoObs = null;
  function setAutoRead(on) {
    S.prefs.auto = on; save();
    if (autoObs) { autoObs.disconnect(); autoObs = null; }
    if (on && "MutationObserver" in window) {
      autoObs = new MutationObserver(function (muts) {
        muts.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { var el = n.matches && n.matches("[data-say]") ? n : n.querySelector && n.querySelector("[data-say]"); if (el) say(el.getAttribute("data-say") || el.innerText); } }); });
      });
      autoObs.observe(document.body, { childList: true, subtree: true });
    }
  }

  // ---------- UI: dock, sheet, toasts ----------
  function css() {
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = BASE + "kit/edu-kit.css"; document.head.append(l);
  }
  function el(tag, props) {
    var n = document.createElement(tag); props = props || {};
    Object.keys(props).forEach(function (k) { var v = props[k]; if (k === "text") n.textContent = v; else if (k === "class") n.className = v; else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v); else if (v != null && v !== false) n.setAttribute(k, v === true ? "" : v); });
    for (var i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c == null) continue; if (Array.isArray(c)) c.forEach(function (x) { if (x) n.append(x); }); else n.append(c); }
    return n;
  }
  var dock;
  function paintDock() {
    if (!dock) return;
    var p = player();
    var who = dock.querySelector("#ek-who");
    who.textContent = p ? p.avatar : "👤";
    who.setAttribute("aria-label", p ? "השחקן: " + p.name + " – החלפה" : "כניסה – מי משחק?");
    who.style.setProperty("--ek-c", p ? p.color : "#888");
    var ta = dock.querySelector("#ek-tab-av"); if (ta) ta.textContent = p ? p.avatar : "☰";
  }
  function buildDock() {
    if (document.documentElement.hasAttribute("data-ek-nodock")) return;
    dock = el("div", { id: "ek-dock", role: "toolbar", "aria-label": "כלים" },
      GAME !== "hub" ? el("a", { id: "ek-home", href: BASE, "aria-label": "לתפריט המשחקים", title: "לתפריט המשחקים", text: "🏠" }) : null,
      el("button", { id: "ek-who", type: "button", onclick: openSheet }),
      el("button", { id: "ek-read", type: "button", "aria-pressed": "false", "aria-label": "הקראה בקול", text: "🔊", onclick: function () { setReadMode(!readMode); } }));
    // collapsed to a slim tab so it never covers game buttons; opens on tap, closes after a while
    var tab = el("button", { id: "ek-tab", type: "button", "aria-label": "תפריט: בית, שחקן, הקראה", "aria-expanded": "false" }, el("span", { id: "ek-tab-av" }));
    dock.prepend(tab);
    var closeT;
    function setOpen(o) { dock.classList.toggle("open", o); tab.setAttribute("aria-expanded", String(o)); clearTimeout(closeT); if (o) closeT = setTimeout(function () { if (!readMode) setOpen(false); }, 6000); }
    tab.addEventListener("click", function () { setOpen(!dock.classList.contains("open")); });
    dock.addEventListener("pointerdown", function () { if (dock.classList.contains("open")) setOpen(true); });
    document.body.append(dock); paintDock();
  }
  function hint(text) {
    var h = el("div", { class: "ek-hint", role: "status", text: text }); document.body.append(h);
    setTimeout(function () { h.classList.add("out"); setTimeout(function () { h.remove(); }, 400); }, 2600);
  }
  var toastQ = [];
  function toastAward(a) {
    toastQ.push(a); if (toastQ.length > 1) return; showNext();
    function showNext() {
      var x = toastQ[0]; if (!x) return;
      var t = el("div", { class: "ek-award", role: "status" }, el("span", { class: "ek-award-i", text: x.icon }), el("span", {}, el("small", { text: "פרס חדש!" }), el("b", { text: x.title })));
      document.body.append(t); chime();
      setTimeout(function () { t.classList.add("out"); setTimeout(function () { t.remove(); toastQ.shift(); showNext(); }, 450); }, 2800);
    }
  }
  function chime() { try { if (localStorage.getItem("geo-sound-muted") === "1") return; var ac = new (window.AudioContext || window.webkitAudioContext)(); [784, 988, 1318].forEach(function (f, i) { var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .09; o.frequency.value = f; g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.001, t + .35); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .4); }); } catch (e) {} }

  // the player sheet: who's playing, add a player, read-aloud settings, link to trophies
  function openSheet(mode) {
    closeSheet();
    mode = typeof mode === "string" ? mode : "pick";
    var p = player();
    var sheet = el("div", { id: "ek-sheet", role: "dialog", "aria-modal": "true", "aria-label": "מי משחק?" });
    var panel = el("div", { class: "ek-panel" });
    sheet.append(el("div", { class: "ek-scrim", onclick: closeSheet }), panel);
    function close() { closeSheet(); }
    var pinFor = typeof mode === "string" && mode.indexOf("pin:") === 0 ? S.players.filter(function (x) { return "pin:" + x.id === mode; })[0] : null;
    if (mode === "add") renderAdd(); else if (pinFor) renderPin(pinFor); else renderPick();
    function renderPick() {
      panel.replaceChildren(
        el("div", { class: "ek-head" }, el("h2", { text: "מי משחק?" }), el("button", { class: "ek-x", type: "button", "aria-label": "סגירה", text: "✕", onclick: close })),
        el("div", { class: "ek-players" },
          S.players.map(function (x) {
            return el("button", { class: "ek-player" + (p && x.id === p.id ? " on" : ""), type: "button", style: "--ek-c:" + x.color, onclick: function () { if (x.pin && (!p || p.id !== x.id)) renderPin(x); else { login(x.id); close(); } } },
              el("span", { class: "ek-av", text: x.avatar }), el("b", { text: x.name }), el("small", { text: (typeof x.grade === "number" ? (x.grade === 0 ? "גן" : "כיתה " + gradeName(x.grade)) : "") + (x.pin ? " 🔒" : "") }));
          }),
          el("button", { class: "ek-player add", type: "button", onclick: renderAdd }, el("span", { class: "ek-av", text: "＋" }), el("b", { text: "שחקן חדש" }))),
        el("div", { class: "ek-row" },
          el("a", { class: "ek-btn", href: BASE + "trophies/", text: "🏆 חדר הפרסים" }),
          el("label", { class: "ek-toggle" }, el("input", { type: "checkbox", checked: S.prefs.auto ? true : null, onchange: function (e) { setAutoRead(e.target.checked); } }), el("span", { text: "הקראה אוטומטית" })),
          el("label", { class: "ek-toggle" }, el("input", { type: "checkbox", checked: S.prefs.slow ? true : null, onchange: function (e) { S.prefs.slow = e.target.checked; save(); } }), el("span", { text: "הקראה איטית" })),
          p ? el("button", { class: "ek-btn ghost", type: "button", text: "יציאה", onclick: function () { logout(); close(); } }) : null),
        el("p", { class: "ek-note", text: "השחקנים והפרסים נשמרים רק במכשיר הזה." }));
    }
    function renderPin(x) {
      var val = "";
      var dots = el("div", { class: "ek-dots" });
      function paint(bad) { dots.textContent = "●".repeat(val.length) + "○".repeat(4 - val.length); dots.classList.toggle("bad", !!bad); }
      var pad = el("div", { class: "ek-pad" }, [1, 2, 3, 4, 5, 6, 7, 8, 9, "⌫", 0, "✓"].map(function (k) {
        return el("button", { type: "button", text: String(k), onclick: function () {
          if (k === "⌫") val = val.slice(0, -1); else if (k === "✓") { if (login(x.id, val)) { close(); return; } val = ""; paint(true); return; } else if (val.length < 4) val += k;
          paint(); if (val.length === 4) { if (login(x.id, val)) close(); else { val = ""; paint(true); } }
        } });
      }));
      panel.replaceChildren(el("div", { class: "ek-head" }, el("button", { class: "ek-x", type: "button", text: "→", "aria-label": "חזרה", onclick: renderPick }), el("h2", { text: x.avatar + " " + x.name })), el("p", { text: "הקלידו את הקוד הסודי" }), dots, pad);
      paint();
    }
    function renderAdd() {
      var av = AVATARS[S.players.length % AVATARS.length], grade = "", pin = "";
      var name = el("input", { id: "ek-name", maxlength: "20", placeholder: "השם שלי", autocomplete: "off" });
      var avs = el("div", { class: "ek-avs" }, AVATARS.map(function (a) { return el("button", { type: "button", text: a, "aria-pressed": String(a === av), onclick: function (e) { av = a; avs.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b === e.currentTarget)); }); } }); }));
      var gr = el("select", { id: "ek-grade", onchange: function (e) { grade = e.target.value; } }, el("option", { value: "", text: "כיתה (לא חובה)" }), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (g) { return el("option", { value: String(g), text: g === 0 ? "גן" : "כיתה " + gradeName(g) }); }));
      var pinIn = el("input", { id: "ek-pin", inputmode: "numeric", maxlength: "4", placeholder: "קוד 4 ספרות (לא חובה)", oninput: function (e) { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 4); pin = e.target.value; } });
      var err = el("p", { class: "ek-err", role: "alert" });
      panel.replaceChildren(
        el("div", { class: "ek-head" }, el("button", { class: "ek-x", type: "button", text: "→", "aria-label": "חזרה", onclick: renderPick }), el("h2", { text: "שחקן חדש" })),
        el("label", { for: "ek-name", text: "איך קוראים לך?" }), name,
        el("p", { text: "בחרו דמות:" }), avs, gr, pinIn, err,
        el("button", { class: "ek-btn go", type: "button", text: "יוצאים לדרך!", onclick: function () {
          if (!name.value.trim()) { err.textContent = "כתבו שם כדי להמשיך"; name.focus(); return; }
          if (pin && pin.length !== 4) { err.textContent = "הקוד צריך 4 ספרות, או השאירו ריק"; return; }
          addPlayer(name.value, av, grade, pin); close(); checkMeta();
        } }));
      setTimeout(function () { name.focus(); }, 50);
    }
    document.body.append(sheet);
    requestAnimationFrame(function () { sheet.classList.add("in"); });
    document.addEventListener("keydown", escClose);
  }
  function escClose(e) { if (e.key === "Escape") closeSheet(); }
  function closeSheet() { var s = document.getElementById("ek-sheet"); if (s) s.remove(); document.removeEventListener("keydown", escClose); }
  function gradeName(g) { return ["גן", "א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ז׳", "ח׳", "ט׳"][g] || String(g); }

  // page entrance animation (a soft fade, skipped for reduced motion)
  function entrance() {
    if (reduced || GAME === "hub") return;
    var v = el("div", { class: "ek-veil" }); document.body.append(v);
    requestAnimationFrame(function () { requestAnimationFrame(function () { v.classList.add("out"); setTimeout(function () { v.remove(); }, 500); }); });
  }

  function init() {
    css(); buildDock(); entrance();
    if (S.prefs.auto) setAutoRead(true);
    if (player()) checkMeta();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();

  window.EduKit = {
    game: GAME, base: BASE, AVATARS: AVATARS,
    player: player, players: function () { return S.players.slice(); }, addPlayer: addPlayer, login: login, logout: logout, removePlayer: removePlayer,
    award: award, awards: function (pid) { return (S.awards[pid || S.current] || []).slice(); }, stats: stats, time: function (pid) { return S.time[pid || S.current] || {}; },
    say: say, canSay: canSay, setReadMode: setReadMode, openPlayers: openSheet, on: on, gradeName: gradeName
  };
})();
