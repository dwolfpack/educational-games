/* Candles of Letters — UI. Depends on logic.js (window.LC). */
(function () {
  "use strict";
  var LC = window.LC;
  var KEY = "letter-candles-v1";
  var app = document.getElementById("app");
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return Object.assign(LC.newState(), s); } catch (e) {} return LC.newState(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  var S = load();
  function report(type, data) {
    if (type === "award" && window.EduKit) window.EduKit.award({ game: "letter-candles", id: data.id, title: data.title, icon: data.icon }); try { if (window.parent !== window) window.parent.postMessage(Object.assign({ source: "edu-game", game: "letter-candles", type: type }, data), "*"); } catch (e) {} }

  function h(tag, props) {
    var n = document.createElement(tag); props = props || {};
    Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (k === "class") n.className = v; else if (k === "text") n.textContent = v; else if (k === "style") n.setAttribute("style", v);
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v); else if (v !== false && v != null) n.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) { var c = arguments[i]; if (Array.isArray(c)) c.forEach(function (x) { if (x != null) n.append(x); }); else if (c != null) n.append(c); }
    return n;
  }
  var timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function screen() { timers.forEach(clearTimeout); timers = []; stopSpeech(); app.replaceChildren(); scrollTo(0, 0); for (var i = 0; i < arguments.length; i++) app.append(arguments[i]); }

  // ---------- sound effects ----------
  var muted = false; try { muted = localStorage.getItem("geo-sound-muted") === "1"; } catch (e) {}
  var ac = null;
  function tone(f, d, type, vol, delay) {
    if (muted) return;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var t = ac.currentTime + (delay || 0); var o = ac.createOscillator(), g = ac.createGain();
      o.type = type || "sine"; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(vol || .12, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) {}
  }
  var sfx = {
    light: function () { tone(880, .12, "triangle"); tone(1320, .25, "sine", .08, .08); },
    oops: function () { tone(330, .15, "sine", .08); tone(262, .22, "sine", .08, .12); },
    tap: function () { tone(600, .05, "square", .03); },
    party: function () { [523, 659, 784, 1046, 1318].forEach(function (f, i) { tone(f, .3, "triangle", .1, i * .12); }); }
  };
  var soundBtn = document.getElementById("btn-sound");
  function paintSound() { soundBtn.textContent = muted ? "🔇" : "🔊"; }
  soundBtn.addEventListener("click", function () { muted = !muted; try { localStorage.setItem("geo-sound-muted", muted ? "1" : "0"); } catch (e) {} if (muted) stopSpeech(); paintSound(); });
  paintSound();

  // ---------- speech (Hebrew voice if the device has one) ----------
  var voice = null;
  function findVoice() {
    try { var vs = speechSynthesis.getVoices(); voice = vs.filter(function (v) { return /^(he|iw)/i.test(v.lang); })[0] || null; } catch (e) { voice = null; }
  }
  if ("speechSynthesis" in window) { findVoice(); speechSynthesis.addEventListener && speechSynthesis.addEventListener("voiceschanged", function () { findVoice(); if (onVoice) onVoice(); }); }
  var onVoice = null;
  function canSpeak() { return !!voice && !muted; }
  function stopSpeech() { try { speechSynthesis.cancel(); } catch (e) {} }
  // speak a list of strings one after another; resolves when done (or right away without a voice)
  function say(parts, btn) {
    return new Promise(function (resolve) {
      if (!canSpeak()) { resolve(); return; }
      stopSpeech();
      if (btn) btn.classList.add("talking");
      var list = [].concat(parts), i = 0;
      (function next() {
        if (i >= list.length) { if (btn) btn.classList.remove("talking"); resolve(); return; }
        var u = new SpeechSynthesisUtterance(list[i++]); u.voice = voice; u.lang = voice.lang; u.rate = .78; u.pitch = 1.05;
        u.onend = next; u.onerror = function () { if (btn) btn.classList.remove("talking"); resolve(); };
        speechSynthesis.speak(u);
      })();
    });
  }
  var PRAISE = ["יָפֶה!", "מְצֻיָּן!", "כׇּל הַכָּבוֹד!", "נָכוֹן!", "אַלּוּף!"];

  // ---------- star jar ----------
  function paintJar() {
    document.getElementById("jar-count").textContent = S.stars;
    document.getElementById("jar-fill").style.height = Math.min(100, (S.stars % 50) * 2) + "%";
  }
  document.getElementById("jar").addEventListener("click", function () { sfx.tap(); showHome(); });

  // ---------- the hanukkiah (SVG) ----------
  // Candles for the night stand from the right; index 4 is the shamash in the middle.
  var SLOTS = [8, 7, 6, 5, 3, 2, 1, 0];
  function menorah(n, states, shamashLit, onShamash) {
    var NS = "http://www.w3.org/2000/svg";
    function el(tag, attrs) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
    var svg = el("svg", { viewBox: "0 0 560 300", class: "menorah", role: "img", "aria-label": "חנוכייה: " + states.filter(Boolean).length + " נרות דולקים מתוך " + n });
    var defs = el("defs", {});
    var g1 = el("linearGradient", { id: "goldg", x1: "0", x2: "0", y1: "0", y2: "1" });
    g1.append(el("stop", { offset: "0", "stop-color": "#FFE08A" }), el("stop", { offset: "1", "stop-color": "#D89B12" }));
    var g2 = el("radialGradient", { id: "glow" }); g2.append(el("stop", { offset: "0", "stop-color": "#FFD36A", "stop-opacity": ".75" }), el("stop", { offset: "1", "stop-color": "#FFD36A", "stop-opacity": "0" }));
    defs.append(g1, g2); svg.append(defs);
    // stand
    svg.append(el("rect", { x: 230, y: 268, width: 100, height: 14, rx: 7, fill: "url(#goldg)" }));
    svg.append(el("rect", { x: 270, y: 206, width: 20, height: 64, fill: "url(#goldg)" }));
    svg.append(el("path", { d: "M40 150 Q40 212 280 212 Q520 212 520 150", fill: "none", stroke: "url(#goldg)", "stroke-width": 12, "stroke-linecap": "round" }));
    for (var i = 0; i < 9; i++) {
      var x = 40 + i * 60, isSh = i === 4, top = isSh ? 96 : 140;
      if (!isSh) svg.append(el("path", { d: "M" + x + " 150 Q" + x + " " + (190 - Math.abs(4 - i) * 4) + " 280 " + (206 - Math.abs(4 - i) * 0), fill: "none", stroke: "url(#goldg)", "stroke-width": 7, opacity: .9 }));
      svg.append(el("rect", { x: x - 16, y: top + 10, width: 32, height: 10, rx: 4, fill: "url(#goldg)" }));
    }
    function candle(x, top, color, state, extra) {
      var g = el("g", extra || {});
      g.append(el("rect", { x: x - 9, y: top - 48, width: 18, height: 58, rx: 4, fill: color, stroke: "#00000022" }));
      g.append(el("line", { x1: x, y1: top - 48, x2: x, y2: top - 56, stroke: "#3A2A1A", "stroke-width": 2 }));
      if (state) {
        var big = state === 2;
        g.append(el("circle", { cx: x, cy: top - 70, r: big ? 34 : 20, fill: "url(#glow)" }));
        var f = el("path", { class: big ? "flame" : "spark", d: big ? "M" + x + " " + (top - 96) + " C" + (x + 14) + " " + (top - 76) + " " + (x + 10) + " " + (top - 58) + " " + x + " " + (top - 56) + " C" + (x - 10) + " " + (top - 58) + " " + (x - 14) + " " + (top - 76) + " " + x + " " + (top - 96) + "Z"
          : "M" + x + " " + (top - 78) + " C" + (x + 8) + " " + (top - 68) + " " + (x + 6) + " " + (top - 58) + " " + x + " " + (top - 57) + " C" + (x - 6) + " " + (top - 58) + " " + (x - 8) + " " + (top - 68) + " " + x + " " + (top - 78) + "Z", fill: big ? "#FF9A1F" : "#FFC83D" });
        g.append(f);
        if (big) g.append(el("path", { class: "flame", d: "M" + x + " " + (top - 82) + " C" + (x + 6) + " " + (top - 70) + " " + (x + 5) + " " + (top - 60) + " " + x + " " + (top - 59) + " C" + (x - 5) + " " + (top - 60) + " " + (x - 6) + " " + (top - 70) + " " + x + " " + (top - 82) + "Z", fill: "#FFF1B0" }));
      }
      return g;
    }
    var colors = ["#5FA8FF", "#FF7DB0", "#7DE0A8", "#FFD45F", "#B48CFF", "#FF9C6B", "#6FE3E8", "#F5F5F5"];
    var sh = candle(280, 96, "#F4E9D0", shamashLit ? 2 : 0, onShamash ? { style: "cursor:pointer", tabindex: "0", role: "button", "aria-label": "הדליקו את השמש" } : null);
    if (onShamash) { sh.addEventListener("click", onShamash); sh.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onShamash(); } }); }
    svg.append(sh);
    for (var c = 0; c < n; c++) {
      var slot = SLOTS[c]; var cx = 40 + slot * 60;
      svg.append(candle(cx, 140, colors[c], states[c] || 0));
    }
    return svg;
  }

  // ---------- HOME ----------
  function nextNight() { for (var n = 1; n <= 8; n++) if (!S.nights[n]) return n; return 8; }
  function showHome() {
    paintJar();
    var nx = nextNight();
    var allDone = Object.keys(S.nights).length >= 8;
    var lit = Object.keys(S.nights).length;
    screen(
      h("h1", { text: "נרות האותיות" }),
      h("p", { class: "sub", text: "שומעים, קוראים – ומדליקים את החנוכייה!" }),
      menorah(8, SLOTS.map(function (_, i) { return i < lit ? 2 : 0; }), lit > 0, null),
      h("button", { class: "big-go", onclick: function () { sfx.tap(); startNight(nx); } }, h("span", { text: "▶" }), h("span", { text: allDone ? "עוד פעם!" : "לילה " + nx })),
      h("div", { class: "nights" }, LC.NIGHTS.map(function (nt) {
        var open = LC.nightUnlocked(S, nt.n), d = S.nights[nt.n];
        return h("button", { class: "night" + (open ? "" : " locked") + (nt.n === nx && !allDone ? " next" : ""), disabled: !open, "aria-label": "לילה " + nt.n + ": " + nt.title + (d ? " – הושלם" : open ? "" : " – נעול"), onclick: function () { sfx.tap(); startNight(nt.n); } },
          d ? h("span", { class: "done", text: d.perfect ? "🌟" : "✔️" }) : null,
          h("b", { text: String(nt.n) }), h("span", { text: open ? nt.title : "🔒" }));
      })),
      h("div", { class: "stickers", "aria-label": "המדבקות שלי" }, LC.STICKERS.map(function (s) { var got = S.stickers.indexOf(s) !== -1; return h("span", { class: got ? "got" : "", text: got ? s : "?" }); }))
    );
  }

  // ---------- NIGHT ----------
  var R = null; // {n, items, i, states, firstTry:[], missedNow}
  function startNight(n) {
    var nt = LC.NIGHTS[n - 1];
    R = { n: n, night: nt, items: LC.buildNight(n, S.review), i: 0, states: new Array(n).fill(0), firstTry: [] };
    var sampleMark = nt.vowels && nt.vowels.length === 1 ? "◌" + LC.V[nt.vowels[0]].marks[0] : nt.words ? "🕎" : "✨";
    var lit = false;
    var tapLine = h("p", { class: "tap-shamash", text: "👆 געו בשמש כדי להדליק אותו" });
    var holder = h("div", {});
    function draw() { holder.replaceChildren(menorah(n, R.states, lit, lit ? null : lightShamash)); }
    function lightShamash() {
      if (lit) return; lit = true; sfx.light(); draw(); tapLine.textContent = "השמש דולק! עכשיו נדליק את הנרות 🕯️";
      say(["הַשַּׁמָּשׁ דּוֹלֵק!"]).then(function () { later(nextItem, 500); });
      if (!canSpeak()) later(nextItem, 900);
    }
    draw();
    screen(
      h("div", { class: "playtop" }, h("button", { class: "round", "aria-label": "חזרה", onclick: function () { sfx.tap(); showHome(); }, text: "✕" }), h("div", { class: "title", text: "לילה " + n + " · " + nt.title })),
      holder,
      h("div", { class: "panel" },
        h("div", { class: "vowel-show", "aria-hidden": "true", text: sampleMark }),
        h("p", { text: nt.hint }),
        tapLine)
    );
    say(["לַיְלָה " + ["", "רִאשׁוֹן", "שֵׁנִי", "שְׁלִישִׁי", "רְבִיעִי", "חֲמִישִׁי", "שִׁשִּׁי", "שְׁבִיעִי", "שְׁמִינִי"][n] + " שֶׁל חֲנֻכָּה.", "גְּעוּ בַּשַּׁמָּשׁ כְּדֵי לְהַדְלִיק אוֹתוֹ."]);
    R.draw = draw;
  }

  function nextItem() {
    if (R.i >= R.items.length) return endNight();
    var ch = R.items[R.i], t = ch.target, isWord = t.kind === "word";
    var firstTry = true, done = false;
    var holder = h("div", {}, menorah(R.n, R.states, true, null));
    var listen = h("button", { class: "listen", "aria-label": "שמעו שוב", text: "🔊", onclick: function () { sfx.tap(); say([t.say], listen); } });
    var parent = h("div", { class: "parent", hidden: canSpeak() }, h("span", { text: "אין קול בעברית במכשיר – הקריאו בקול:" }), h("b", { text: t.text }));
    var hint = h("div", {});
    var choices = h("div", { class: "choices" + (isWord ? " words" : ""), style: "--n:" + ch.options.length, "data-answer": t.text });
    ch.options.forEach(function (o) {
      var b = h("button", { class: "choice" + (isWord ? " word" : ""), text: o.text, "aria-label": o.text, onclick: function () {
        if (done || b.disabled) return;
        if (o.text === t.text) {
          done = true; b.classList.add("right"); sfx.light();
          choices.querySelectorAll(".choice").forEach(function (x) { if (x !== b) x.classList.add("dim"); });
          R.firstTry.push(firstTry);
          if (firstTry) { S.stars++; paintJar(); LC.noteFixed(S, t); } else LC.noteMiss(S, t);
          var ci = Math.floor(R.i / 2); R.states[ci] = Math.min(2, R.states[ci] + 1);
          holder.replaceChildren(menorah(R.n, R.states, true, null));
          save();
          if (isWord) hint.replaceChildren(h("div", { class: "pic", "aria-hidden": "true", text: t.pic }));
          say([PRAISE[Math.floor(Math.random() * PRAISE.length)]].concat(isWord ? [t.say] : [])).then(function () { later(function () { R.i++; nextItem(); }, isWord ? 700 : 350); });
          if (!canSpeak()) later(function () { R.i++; nextItem(); }, isWord ? 1600 : 1000);
        } else {
          firstTry = false; b.classList.add("wrong"); b.disabled = true; sfx.oops();
          later(function () { b.classList.remove("wrong"); b.classList.add("dim"); }, 520);
          if (!isWord) {
            hint.replaceChildren(h("div", { class: "hintbox" }, h("span", { class: "mark", text: t.text }), h("p", { text: "חפשו את " + LC.V[t.vowel].name + (t.vowel === "o" ? " – נקודה למעלה" : t.vowel === "u" ? " – נקודה בבטן של הוו" : "") })));
          } else hint.replaceChildren(h("div", { class: "hintbox" }, h("p", { text: "האזינו שוב ונסו מילה אחרת 👂" })));
          say(["זֶה " + o.say + ".", "חַפְּשׂוּ אֶת: " + t.say]);
        }
      } });
      choices.append(b);
    });
    screen(
      h("div", { class: "playtop" }, h("button", { class: "round", "aria-label": "חזרה", onclick: function () { sfx.tap(); showHome(); }, text: "✕" }), h("div", { class: "title num", text: "לילה " + R.n + " · " + (R.i + 1) + " / " + R.items.length })),
      holder, listen, parent, choices, hint
    );
    // say the target on arrival
    later(function () { say([t.say], listen); }, 250);
    onVoice = function () { parent.hidden = canSpeak(); };
  }

  function endNight() {
    var res = LC.finishNight(S, R.n, R.firstTry); save(); paintJar();
    report("progress", { night: R.n, stars: res.stars, perfect: res.perfect });
    if (res.sticker) report("award", { id: "night-" + R.n, title: "מדבקת לילה " + R.n, icon: res.sticker });
    sfx.party(); rain();
    var more = R.n < 8;
    screen(
      menorah(R.n, R.states, true, null),
      h("div", { class: "panel" },
        h("div", { class: "reward", "aria-hidden": "true", text: res.sticker || (res.perfect ? "🌟" : "🕎") }),
        h("h1", { text: R.n === 8 ? "כל החנוכייה דולקת!" : "כל הנרות דולקים!" }),
        h("p", { class: "num", style: "font-size:24px", text: "קיבלת " + res.stars + " ⭐ לצנצנת" + (res.sticker ? " ומדבקה חדשה!" : "") }),
        h("div", { class: "row" },
          h("button", { class: "btn", onclick: function () { sfx.tap(); showHome(); }, text: "🏠 הביתה" }),
          more ? h("button", { class: "btn go", onclick: function () { sfx.tap(); startNight(R.n + 1); }, text: "לילה " + (R.n + 1) + " ▶" })
               : h("button", { class: "btn go", onclick: function () { sfx.tap(); startNight(8); }, text: "עוד פעם ▶" })))
    );
    say(["חַג חֲנֻכָּה שָׂמֵחַ!", "כׇּל הַנֵּרוֹת דּוֹלְקִים!"]);
  }
  function rain() {
    if (reduced) return;
    var box = h("div", { class: "rain", "aria-hidden": "true" });
    var items = ["🍩", "🌀", "⭐", "🕯️", "✨"];
    for (var i = 0; i < 26; i++) box.append(h("span", { text: items[i % items.length], style: "left:" + Math.random() * 100 + "%;animation-duration:" + (2 + Math.random() * 2.5) + "s;animation-delay:" + Math.random() * 1.2 + "s" }));
    document.body.append(box); setTimeout(function () { box.remove(); }, 6000);
  }

  showHome();
})();
