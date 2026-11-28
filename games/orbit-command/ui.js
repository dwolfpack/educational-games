/* Orbit Command — UI. Depends on logic.js (window.OC). */
(function () {
  "use strict";
  var OC = window.OC;
  var KEY = "orbit-command-v1";
  var app = document.getElementById("app");

  // ---------- storage ----------
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return Object.assign(OC.newState(), s); } catch (e) {}
    return OC.newState();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  var S = load();
  var muted = false; try { muted = localStorage.getItem("geo-sound-muted") === "1"; } catch (e) {}

  // Tell a hosting page (Game Workshop) about awards and progress. Harmless when there is none.
  function report(type, data) {
    try { if (window.parent && window.parent !== window) window.parent.postMessage(Object.assign({ source: "edu-game", game: "orbit-command", type: type }, data), "*"); } catch (e) {}
  }

  // ---------- tiny DOM helper ----------
  function h(tag, props) {
    var n = document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k === "style") n.setAttribute("style", v);
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) n.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (Array.isArray(c)) c.forEach(function (x) { if (x != null) n.append(x); });
      else if (c != null) n.append(c);
    }
    return n;
  }
  function screen() { app.replaceChildren(); window.scrollTo(0, 0); stopArcade(); for (var i = 0; i < arguments.length; i++) app.append(arguments[i]); }

  // ---------- sound ----------
  var ac = null;
  function tone(freq, dur, type, vol, delay) {
    if (muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var t = ac.currentTime + (delay || 0);
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = type || "sine"; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol || .12, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
    } catch (e) {}
  }
  var sfx = {
    good: function () { tone(660, .12, "triangle"); tone(990, .18, "triangle", .1, .09); },
    bad: function () { tone(200, .25, "sawtooth", .07); },
    click: function () { tone(520, .05, "square", .04); },
    win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, .25, "triangle", .1, i * .11); }); },
    award: function () { [784, 988, 1318].forEach(function (f, i) { tone(f, .3, "sine", .1, i * .08); }); }
  };
  var soundBtn = document.getElementById("btn-sound");
  function paintSound() { soundBtn.textContent = muted ? "🔇" : "🔊"; soundBtn.setAttribute("aria-pressed", String(!muted)); }
  soundBtn.addEventListener("click", function () { muted = !muted; try { localStorage.setItem("geo-sound-muted", muted ? "1" : "0"); } catch (e) {} paintSound(); });
  paintSound();

  // ---------- starfield ----------
  var sc = document.getElementById("stars"), sx = sc.getContext("2d"), starList = [], warp = 0;
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function sizeStars() {
    var d = Math.min(2, window.devicePixelRatio || 1);
    sc.width = innerWidth * d; sc.height = innerHeight * d; sx.setTransform(d, 0, 0, d, 0, 0);
    starList = []; for (var i = 0; i < Math.min(220, innerWidth * innerHeight / 5000); i++) starList.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, z: Math.random() * .9 + .1 });
  }
  function drawStars() {
    sx.fillStyle = "#070B1F"; sx.fillRect(0, 0, innerWidth, innerHeight);
    var g = sx.createRadialGradient(innerWidth * .8, innerHeight * .15, 0, innerWidth * .8, innerHeight * .15, innerWidth * .7);
    g.addColorStop(0, "rgba(120,80,255,.18)"); g.addColorStop(1, "rgba(0,0,0,0)"); sx.fillStyle = g; sx.fillRect(0, 0, innerWidth, innerHeight);
    for (var i = 0; i < starList.length; i++) {
      var s = starList[i];
      if (!reduced) { s.y += s.z * (.15 + warp * 6); if (s.y > innerHeight) { s.y = 0; s.x = Math.random() * innerWidth; } }
      sx.fillStyle = "rgba(255,255,255," + (.35 + s.z * .6) + ")";
      var len = 1 + warp * 10 * s.z;
      sx.fillRect(s.x, s.y, s.z * 1.8, s.z * 1.8 * len);
    }
    warp *= .94;
    if (!reduced) requestAnimationFrame(drawStars);
  }
  addEventListener("resize", function () { sizeStars(); if (reduced) drawStars(); });
  sizeStars(); drawStars();
  function boost() { warp = 1; }

  // ---------- confetti ----------
  function burst(n) {
    if (reduced) return;
    var c = h("canvas", { class: "burst" }); document.body.append(c);
    var x = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight;
    var cols = ["#FFD447", "#FFB547", "#3DDC97", "#9C7BFF", "#4DA3FF", "#FF6FA8"];
    var ps = []; for (var i = 0; i < (n || 120); i++) ps.push({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - .5) * 14, vy: Math.random() * -12 - 2, r: Math.random() * 6 + 3, c: cols[i % cols.length], a: Math.random() * 6 });
    var f = 0;
    (function step() {
      x.clearRect(0, 0, c.width, c.height);
      ps.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += .35; p.a += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); });
      if (++f < 110) requestAnimationFrame(step); else c.remove();
    })();
  }

  // ---------- toast ----------
  var toastT, toastQ = [];
  function toast(icon, text) {
    toastQ.push([icon, text]); if (toastQ.length === 1) nextToast();
  }
  function nextToast() {
    var t = document.getElementById("toast"); var item = toastQ[0]; if (!item) return;
    t.replaceChildren(h("span", { class: "i", text: item[0] }), h("span", { text: item[1] })); t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; toastQ.shift(); setTimeout(nextToast, 200); }, 2600);
  }
  function announceAwards(ids) {
    ids.forEach(function (id) {
      var a = OC.ACHIEVEMENTS.filter(function (x) { return x.id === id; })[0]; if (!a) return;
      sfx.award(); toast(a.icon, "הישג חדש: " + a.name);
      report("award", { id: a.id, title: a.name, icon: a.icon });
    });
  }

  // ---------- HUD ----------
  function paintHud() {
    var r = OC.rankFor(S.xp);
    document.getElementById("hud-rank-icon").textContent = r.rank.icon;
    document.getElementById("hud-rank-name").textContent = r.rank.name + (r.next ? "" : " ✦");
    document.getElementById("hud-xp").textContent = S.xp.toLocaleString() + " XP";
    document.getElementById("hud-xp-fill").style.width = Math.round(r.progress * 100) + "%";
    var d = OC.daysUntil(OC.TEST_DATE), c = document.getElementById("hud-count");
    c.hidden = d < 0;
    c.textContent = d === 0 ? "המבחן היום – בהצלחה!" : d === 1 ? "המבחן מחר" : "מבחן בעוד " + d + " ימים";
  }
  document.getElementById("hud-rank").addEventListener("click", function () { sfx.click(); showAwards(); });
  var lastRank = OC.rankFor(S.xp).rank.name;
  function addXp(n) {
    S.xp += n; paintHud();
    var now = OC.rankFor(S.xp).rank;
    if (now.name !== lastRank) { lastRank = now.name; sfx.win(); burst(80); toast(now.icon, "עלית בדרגה: " + now.name); report("award", { id: "rank-" + now.xp, title: "דרגה: " + now.name, icon: now.icon }); }
  }

  // ---------- HOME ----------
  var PATCH_ICON = { gold: "🥇", silver: "🥈", bronze: "🥉" };
  function showHome() {
    paintHud();
    var review = OC.reviewList(S);
    var nextM = OC.MISSIONS.filter(function (m) { return !S.best[m.id]; })[0];
    var d = OC.daysUntil(OC.TEST_DATE);
    screen(h("div", { class: "stack" },
      h("section", { class: "hero" },
        h("div", { class: "ship", "aria-hidden": "true", text: "🚀" }),
        h("p", { class: "eyebrow", text: "יחידה 1 · אסטרונומיה – מסע בחלל ובזמן" }),
        h("h1", { text: "פיקוד המסלול" }),
        h("p", { class: "soft", text: d >= 0 ? "שש משימות, מהמפץ הגדול ועד השביטים – והכנה מלאה למבחן ב־2.12." : "שש משימות, מהמפץ הגדול ועד השביטים." }),
        nextM ? h("button", { class: "btn primary", style: "margin-top:8px;min-width:240px", onclick: function () { sfx.click(); showBrief(nextM); }, text: Object.keys(S.best).length ? "למשימה הבאה ›" : "שיגור! ›" }) : null),
      h("div", { class: "side-actions" },
        review.length ? h("button", { class: "tile hot", onclick: function () { sfx.click(); startReview(); } },
          h("span", { class: "ic", text: "🔁" }), h("span", {}, h("b", { text: "חזרה על טעויות" }), h("small", { text: review.length + " שאלות מחכות לתיקון" }))) : null,
        h("button", { class: "tile" + (Object.keys(S.best).length >= 3 ? " hot" : ""), onclick: function () { sfx.click(); startExam(); } },
          h("span", { class: "ic", text: "🛰️" }), h("span", {}, h("b", { text: "מבחן מרכז הבקרה" }), h("small", { text: S.exam ? "שיא: " + Math.round(S.exam.best * 100) + "% · 20 שאלות מעורבות" : "סימולציה: 20 שאלות מכל הנושאים" }))),
        h("button", { class: "tile", onclick: function () { sfx.click(); showAwards(); } },
          h("span", { class: "ic", text: "🏅" }), h("span", {}, h("b", { text: "פרסים ושליטה" }), h("small", { text: Object.keys(S.achievements).length + " מתוך " + OC.ACHIEVEMENTS.length + " הישגים" })))),
      h("h2", { text: "המשימות" }),
      h("div", { class: "missions" }, OC.MISSIONS.map(function (m, i) {
        var b = S.best[m.id];
        return h("button", { class: "mission", style: "--c:" + m.color, onclick: function () { sfx.click(); showBrief(m); } },
          h("span", { class: "planet", "aria-hidden": "true", text: m.icon }),
          h("span", {}, h("b", { text: (i + 1) + ". " + m.name }), h("small", { text: m.sub + (m.arcade ? " · שלב טיסה" : "") })),
          b ? h("span", { class: "patch", title: "שיא: " + Math.round(b.acc * 100) + "%", text: PATCH_ICON[b.patch] }) : null);
      }))
    ));
  }

  // ---------- MISSION FLOW ----------
  var RUN = null; // {mode, mission, ids:[qid], i, scores:[], mistakesTotal, streak, xpGained, wrongIds:[]}
  function showBrief(m) {
    screen(h("div", { class: "stack card", style: "--c:" + m.color },
      h("div", { style: "display:flex;gap:14px;align-items:center" },
        h("span", { class: "mission", style: "--c:" + m.color + ";padding:0;border:0;background:none;min-height:0" }, h("span", { class: "planet", text: m.icon })),
        h("div", {}, h("p", { class: "eyebrow", text: "תדריך משימה" }), h("h2", { text: m.name }))),
      h("p", { style: "font-size:18px", text: m.brief }),
      h("p", { class: "soft", text: m.questions.length + " אתגרים · טעות היא חלק מהלמידה – תמיד יש הסבר." }),
      h("div", { class: "row" },
        h("button", { class: "btn", onclick: function () { sfx.click(); showHome(); }, text: "חזרה" }),
        h("button", { class: "btn primary", onclick: function () { sfx.click(); boost(); startMission(m); }, text: "יוצאים לדרך ›" }))));
  }
  function startMission(m) {
    RUN = { mode: "mission", mission: m, ids: m.questions.map(function (_, i) { return OC.qid(m.id, i); }), i: 0, scores: [], marks: [], streak: 0, xpGained: 0, arcadeHits: 0 };
    nextQuestion();
  }
  function startReview() {
    var ids = OC.shuffle(OC.reviewList(S)).slice(0, 10);
    if (!ids.length) { showHome(); return; }
    RUN = { mode: "review", mission: null, ids: ids, i: 0, scores: [], marks: [], streak: 0, xpGained: 0 };
    nextQuestion();
  }
  function nextQuestion() {
    if (RUN.i >= RUN.ids.length) { finishRun(); return; }
    var found = OC.questionById(RUN.ids[RUN.i]);
    var q = found.q, m = found.mission;
    var head = h("div", { class: "qhead" },
      h("button", { class: "icon-btn", "aria-label": "יציאה", onclick: function () { sfx.click(); showHome(); }, text: "✕" }),
      h("div", { class: "dots", "aria-label": "התקדמות" }, RUN.ids.map(function (_, k) { return h("i", { class: k < RUN.i ? (RUN.marks[k] ? "done" : "miss") : k === RUN.i ? "now" : "" }); })),
      h("span", { class: "streak num", text: RUN.streak >= 2 ? "🔥 " + RUN.streak : "" }));
    var tag = h("p", { class: "eyebrow", text: (RUN.mode === "review" ? "חזרה · " : "") + m.icon + " " + m.name });
    var body = h("div", { class: "stack" });
    var fb = h("div", {});
    screen(h("div", { class: "stack" }, head, h("div", { class: "card stack" }, tag, body), fb));
    var done = function (result) { onAnswered(found, result, fb); };
    var useArcade = m.arcade && RUN.mode === "mission" && (q.type === "mcq" || q.type === "tf");
    if (useArcade) renderArcade(q, body, done);
    else ({ mcq: renderMcq, tf: renderTf, order: renderOrder, sort: renderSort, match: renderMatch })[q.type](q, body, done);
  }
  function onAnswered(found, result, fb) {
    var id = OC.qid(found.mission.id, found.index);
    OC.recordAnswer(S, id, result);
    RUN.scores.push(result.score); RUN.marks.push(result.correct);
    if (result.correct) { RUN.streak++; sfx.good(); boost(); } else { RUN.streak = 0; sfx.bad(); }
    S.bestStreak = Math.max(S.bestStreak, RUN.streak);
    var xp = OC.xpFor(result.score, result.correct, RUN.streak); RUN.xpGained += xp; addXp(xp);
    OC.markDay(S); save();
    announceAwards(OC.checkAchievements(S, { streak: RUN.streak }));
    var q = found.q;
    var cont = h("button", { class: "btn primary wide", text: RUN.i + 1 < RUN.ids.length ? "המשך ›" : "לסיכום ›", onclick: function () { sfx.click(); RUN.i++; nextQuestion(); } });
    fb.replaceChildren(h("div", { class: "stack" },
      h("div", { class: "feedback " + (result.correct ? "good" : "bad") },
        h("span", { class: "ic", text: result.correct ? "✅" : result.score > 0 ? "🟡" : "💡" }),
        h("div", {}, h("b", { text: result.correct ? pick(["מעולה!", "בול!", "בדיוק!", "כל הכבוד!"]) + "  +" + xp + " XP" : result.score > 0 ? "כמעט! " + Math.round(result.score * 100) + "% נכון  +" + xp + " XP" : "לא נורא – ככה לומדים." }),
          h("p", { text: q.why }))),
      cont));
    setTimeout(function () { cont.focus(); fb.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" }); }, 60);
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  function finishRun() {
    if (RUN.mode === "exam") return finishExam();
    var flawless = RUN.marks.every(Boolean);
    var res = null;
    if (RUN.mode === "mission") res = OC.finishMission(S, RUN.mission.id, RUN.scores);
    save();
    var ctx = { flawlessMission: RUN.mode === "mission" && flawless, arcadeNoHit: RUN.mission && RUN.mission.arcade && RUN.arcadeHits === 0 && flawless };
    var earned = OC.checkAchievements(S, ctx); save();
    var acc = RUN.scores.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, RUN.scores.length);
    if (res && res.patch === "gold") { sfx.win(); burst(160); } else sfx.win();
    if (res) report("progress", { mission: RUN.mission.id, patch: res.patch, accuracy: res.accuracy, xp: S.xp });
    var nextM = RUN.mode === "mission" ? OC.MISSIONS[OC.MISSIONS.indexOf(RUN.mission) + 1] : null;
    var wrongLeft = OC.reviewList(S).length;
    screen(h("div", { class: "card stack", style: "text-align:center" },
      h("p", { class: "eyebrow", text: RUN.mode === "mission" ? "המשימה הושלמה" : "החזרה הושלמה" }),
      res ? h("div", { class: "big-patch", text: PATCH_ICON[res.patch] }) : h("div", { class: "big-patch", text: "🔁" }),
      h("h2", { text: RUN.mode === "mission" ? RUN.mission.name + (res.patch === "gold" ? " – תג זהב!" : res.patch === "silver" ? " – תג כסף" : " – תג ארד") : "תיקנת טעויות" }),
      res && res.patch !== "gold" ? h("p", { class: "soft", text: "תג זהב = הכול נכון בניסיון הראשון. אפשר לחזור למשימה מתי שרוצים." }) : null,
      h("div", { class: "stats" },
        h("div", {}, h("b", { class: "num", text: Math.round(acc * 100) + "%" }), h("span", { text: "דיוק" })),
        h("div", {}, h("b", { class: "num", text: "+" + RUN.xpGained }), h("span", { text: "XP" })),
        h("div", {}, h("b", { class: "num", text: String(S.bestStreak) }), h("span", { text: "רצף שיא" }))),
      earned.length ? h("div", { class: "ach" }, earned.map(function (id) { var a = OC.ACHIEVEMENTS.filter(function (x) { return x.id === id; })[0]; return h("div", {}, h("div", { class: "i", text: a.icon }), h("b", { text: a.name }), h("small", { text: a.desc })); })) : null,
      h("div", { class: "row" },
        wrongLeft ? h("button", { class: "btn", onclick: function () { sfx.click(); startReview(); }, text: "🔁 חזרה על טעויות (" + wrongLeft + ")" }) : null,
        nextM ? h("button", { class: "btn primary", onclick: function () { sfx.click(); showBrief(nextM); }, text: "משימה הבאה: " + nextM.name + " ›" })
              : h("button", { class: "btn primary", onclick: function () { sfx.click(); showHome(); }, text: "לבסיס ›" }))));
    announceAwards(earned);
  }

  // ---------- question renderers ----------
  function renderMcq(q, body, done) {
    body.append(h("p", { class: "prompt", text: q.q }));
    var opts = h("div", { class: "opts" }); body.append(opts);
    OC.shuffle(q.options).forEach(function (o, i) {
      var b = h("button", { class: "opt", text: o, onclick: function () {
        var r = OC.grade(q, o);
        opts.querySelectorAll("button").forEach(function (x) { x.disabled = true; if (x.textContent === q.options[0]) x.classList.add("right"); });
        if (!r.correct) b.classList.add("wrong");
        done(r);
      } });
      opts.append(b);
    });
    keyChoice(opts);
  }
  function renderTf(q, body, done) {
    body.append(h("p", { class: "prompt", text: q.q }));
    var opts = h("div", { class: "opts tf" }); body.append(opts);
    [[true, "✔ נכון"], [false, "✘ לא נכון"]].forEach(function (p) {
      var b = h("button", { class: "opt", text: p[1], onclick: function () {
        var r = OC.grade(q, p[0]);
        opts.querySelectorAll("button").forEach(function (x, i) { x.disabled = true; if ((i === 0) === q.answer) x.classList.add("right"); });
        if (!r.correct) b.classList.add("wrong");
        done(r);
      } });
      opts.append(b);
    });
    keyChoice(opts);
  }
  // number keys 1..4 pick options on desktop
  var keyHandler = null;
  function keyChoice(container) {
    if (keyHandler) removeEventListener("keydown", keyHandler);
    keyHandler = function (e) {
      if (!document.body.contains(container)) { removeEventListener("keydown", keyHandler); keyHandler = null; return; }
      var n = parseInt(e.key, 10); var bs = container.querySelectorAll("button:not(:disabled)");
      if (n >= 1 && n <= bs.length) { e.preventDefault(); bs[n - 1].click(); }
    };
    addEventListener("keydown", keyHandler);
  }
  function renderOrder(q, body, done) {
    body.append(h("p", { class: "prompt", text: q.q }), h("p", { class: "soft", style: "font-size:14px", text: "הקישו על הפריטים לפי הסדר. הקשה על מקום תפוס מחזירה אותו." }));
    var placed = new Array(q.items.length).fill(null);
    var slots = h("div", { class: "slots" }), pool = h("div", { class: "pool" });
    var check = h("button", { class: "btn primary wide", disabled: true, text: "בדיקה", onclick: function () {
      var r = OC.grade(q, placed);
      slots.querySelectorAll(".slot").forEach(function (s, i) { s.classList.add(r.wrongAt[i] ? "no" : "ok"); s.disabled = true; });
      pool.remove(); check.remove();
      if (!r.correct) body.append(h("div", { class: "stack" }, h("p", { class: "soft", text: "הסדר הנכון:" }), h("ol", { style: "padding-inline-start:22px;display:grid;gap:4px" }, q.items.map(function (t) { return h("li", { text: t }); }))));
      done(r);
    } });
    function paint() {
      slots.replaceChildren(); pool.replaceChildren();
      placed.forEach(function (t, i) {
        slots.append(h("button", { class: "slot" + (t ? " filled" : ""), text: t || "…", "aria-label": "מקום " + (i + 1) + (t ? ": " + t : " ריק"), onclick: function () { if (t) { placed[i] = null; sfx.click(); paint(); } } }));
      });
      order.forEach(function (t) {
        if (placed.indexOf(t) !== -1) return;
        pool.append(h("button", { class: "chip", text: t, onclick: function () { var k = placed.indexOf(null); if (k !== -1) { placed[k] = t; sfx.click(); paint(); } } }));
      });
      check.disabled = placed.indexOf(null) !== -1;
    }
    var order = OC.shuffle(q.items);
    if (order.join() === q.items.join()) order.reverse();
    body.append(slots, pool, check); paint();
  }
  function renderSort(q, body, done) {
    var items = OC.shuffle(q.items), k = 0, mistakes = 0;
    body.append(h("p", { class: "prompt", text: q.q }));
    var card = h("div", { class: "sort-item", "aria-live": "polite" });
    var bins = h("div", { class: "bins" });
    var trays = [];
    q.bins.forEach(function (name, bi) {
      var tray = h("div", { class: "tray" }); trays.push(tray);
      var b = h("button", { class: "bin", onclick: function () { choose(bi, b); } }, h("span", { text: name }), h("small", { text: "מקש " + (bi + 1) }), tray);
      bins.append(b);
    });
    body.append(h("div", { class: "sortbox" }, card, bins));
    function show() { card.textContent = items[k][0]; }
    function choose(bi, el) {
      if (k >= items.length) return;
      var it = items[k], ok = it[1] === bi;
      if (!ok) { mistakes++; sfx.bad(); el.classList.add("flash-bad"); setTimeout(function () { el.classList.remove("flash-bad"); }, 400); toast("💡", it[0] + " ← " + q.bins[it[1]]); }
      else { sfx.click(); el.classList.add("flash-good"); setTimeout(function () { el.classList.remove("flash-good"); }, 250); }
      trays[it[1]].append(h("span", { text: it[0] }));
      k++;
      if (k < items.length) show();
      else { card.textContent = mistakes ? "סיימת – " + mistakes + " טעויות" : "מושלם!"; bins.querySelectorAll("button").forEach(function (b) { b.disabled = true; }); done(OC.grade(q, mistakes)); }
    }
    show();
    keyChoice(bins);
  }
  function renderMatch(q, body, done) {
    body.append(h("p", { class: "prompt", text: q.q }), h("p", { class: "soft", style: "font-size:14px", text: "בחרו פריט מכל עמודה כדי לחבר ביניהם." }));
    var lefts = OC.shuffle(q.pairs.map(function (p) { return p[0]; })), rights = OC.shuffle(q.pairs.map(function (p) { return p[1]; }));
    var selL = null, selR = null, mistakes = 0, matched = 0;
    var colL = h("div", { class: "col" }), colR = h("div", { class: "col" });
    function answerOf(l) { return q.pairs.filter(function (p) { return p[0] === l; })[0][1]; }
    function tryPair() {
      if (!selL || !selR) return;
      var l = selL, r = selR; selL = selR = null;
      if (answerOf(l.dataset.v) === r.dataset.v) {
        sfx.good(); [l, r].forEach(function (x) { x.classList.remove("sel"); x.classList.add("done"); x.disabled = true; });
        if (++matched === q.pairs.length) done(OC.grade(q, mistakes));
      } else {
        mistakes++; sfx.bad(); [l, r].forEach(function (x) { x.classList.remove("sel"); x.classList.add("bad"); setTimeout(function () { x.classList.remove("bad"); }, 400); });
      }
    }
    lefts.forEach(function (t) { var b = h("button", { class: "chip", "data-v": t, text: t, onclick: function () { if (selL) selL.classList.remove("sel"); selL = b; b.classList.add("sel"); sfx.click(); tryPair(); } }); colL.append(b); });
    rights.forEach(function (t) { var b = h("button", { class: "chip", "data-v": t, text: t, onclick: function () { if (selR) selR.classList.remove("sel"); selR = b; b.classList.add("sel"); sfx.click(); tryPair(); } }); colR.append(b); });
    body.append(h("div", { class: "match" }, colL, colR));
  }

  // ---------- ARCADE: fly through the right gate ----------
  var ARC = null;
  function stopArcade() { if (ARC) { ARC.stop = true; removeEventListener("keydown", ARC.key); ARC = null; } }
  function renderArcade(q, body, done) {
    var opts = q.type === "tf" ? [["נכון", true], ["לא נכון", false]] : OC.shuffle(q.options).map(function (o) { return [o, o]; });
    var n = opts.length;
    body.append(h("p", { class: "arcade-q", text: q.q }),
      h("p", { class: "soft", style: "font-size:14px", text: "היגו לשער הנכון ← → או הקישו על הנתיב. היזהרו מאסטרואידים!" }));
    var wrap = h("div", { class: "arcade" });
    var cv = h("canvas", { "aria-label": "שלב טיסה. האפשרויות: " + opts.map(function (o) { return o[0]; }).join(", ") });
    var lanes = h("div", { class: "lanes", style: "grid-template-columns:repeat(" + n + ",1fr)" });
    // accessible fallback: lane buttons double as answer buttons for keyboard/screen readers
    for (var i = 0; i < n; i++) (function (i) { lanes.append(h("button", { "aria-label": "נתיב: " + opts[i][0], onclick: function () { if (ARC === me) me.target = i; } })); })(i);
    wrap.append(cv, lanes); body.append(wrap);
    var hearts = h("p", { class: "hearts", "aria-live": "polite" }); body.append(hearts);
    var ctx = cv.getContext("2d");
    var W, Hh, dpr = Math.min(2, devicePixelRatio || 1);
    function size() { var r = cv.getBoundingClientRect(); W = r.width; Hh = r.height; cv.width = W * dpr; cv.height = Hh * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size();
    stopArcade();
    ARC = { stop: false, lane: Math.floor(n / 2), x: 0, target: Math.floor(n / 2), gateY: -120, rocks: [], shield: 3, t: 0, answered: false, flash: 0 };
    ARC.x = laneX(ARC.lane);
    var me = ARC; // this question's run; older animation loops must stop when a new run starts
    ARC.key = function (e) {
      if (ARC !== me) return;
      // visual left/right regardless of RTL: lanes are laid out left→right in the canvas
      if (e.key === "ArrowLeft") { ARC.target = Math.max(0, ARC.target - 1); e.preventDefault(); }
      if (e.key === "ArrowRight") { ARC.target = Math.min(n - 1, ARC.target + 1); e.preventDefault(); }
      var k = parseInt(e.key, 10); if (k >= 1 && k <= n) ARC.target = k - 1;
    };
    addEventListener("keydown", ARC.key);
    var sx0 = null;
    wrap.addEventListener("touchstart", function (e) { sx0 = e.touches[0].clientX; }, { passive: true });
    wrap.addEventListener("touchend", function (e) { if (sx0 == null || ARC !== me) return; var dx = e.changedTouches[0].clientX - sx0; if (Math.abs(dx) > 40) ARC.target = Math.max(0, Math.min(n - 1, ARC.target + (dx > 0 ? 1 : -1))); sx0 = null; });
    function laneX(i) { return (i + .5) * (W / n); }
    function paintHearts() { hearts.textContent = "מגן: " + "🛡️".repeat(ARC.shield) + "▫️".repeat(3 - ARC.shield); }
    paintHearts();
    var speed = 1.15; // px per frame at 60fps
    var last = performance.now();
    function wrapText(text, x, y, maxW, lh) {
      var words = String(text).split(" "), lines = [], cur = "";
      words.forEach(function (w) { var t = cur ? cur + " " + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
      if (cur) lines.push(cur);
      lines = lines.slice(0, 3);
      lines.forEach(function (l, i) { ctx.fillText(l, x, y + (i - (lines.length - 1) / 2) * lh); });
    }
    function frame(now) {
      if (ARC !== me || me.stop) return;
      var dt = Math.min(3, (now - last) / 16.7); last = now; ARC.t += dt;
      ARC.x += (laneX(ARC.target) - ARC.x) * Math.min(1, .2 * dt);
      ctx.clearRect(0, 0, W, Hh);
      // speed lines
      ctx.strokeStyle = "rgba(160,180,255,.18)"; ctx.lineWidth = 1;
      for (var i = 0; i < 26; i++) { var yy = ((i * 53 + ARC.t * 6) % Hh); var xx = (i * 97) % W; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + 14); ctx.stroke(); }
      // lane dividers
      ctx.strokeStyle = "rgba(255,255,255,.07)";
      for (var j = 1; j < n; j++) { ctx.beginPath(); ctx.moveTo(j * W / n, 0); ctx.lineTo(j * W / n, Hh); ctx.stroke(); }
      var shipY = Hh - 54;
      // asteroids (only before the gate arrives)
      if (!ARC.answered && ARC.gateY < shipY - 160 && Math.random() < .012 * dt) ARC.rocks.push({ lane: Math.floor(Math.random() * n), y: -30, r: 14 + Math.random() * 10, s: 2 + Math.random() * 1.5 });
      ARC.rocks.forEach(function (r) {
        r.y += r.s * dt;
        var rx = laneX(r.lane);
        ctx.fillStyle = "#8B7F74"; ctx.beginPath(); ctx.arc(rx, r.y, r.r, 0, 7); ctx.fill();
        ctx.fillStyle = "#6B6158"; ctx.beginPath(); ctx.arc(rx - r.r * .3, r.y - r.r * .2, r.r * .3, 0, 7); ctx.fill();
        if (!r.hit && Math.abs(r.y - shipY) < r.r + 14 && Math.abs(rx - ARC.x) < r.r + 16) { r.hit = true; ARC.shield = Math.max(0, ARC.shield - 1); RUN.arcadeHits++; ARC.flash = 12; sfx.bad(); paintHearts(); }
      });
      ARC.rocks = ARC.rocks.filter(function (r) { return r.y < Hh + 40 && !r.hit; });
      // gates
      if (!ARC.answered) ARC.gateY += speed * dt;
      var gh = 74;
      ctx.font = "700 " + (W < 420 ? 13 : 15) + "px Rubik, Heebo, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "rtl";
      for (var g = 0; g < n; g++) {
        var gx = g * W / n + 6, gw = W / n - 12;
        var col = "rgba(77,163,255,.22)", edge = "#4DA3FF";
        if (ARC.answered) { var isRight = opts[g][1] === (q.type === "tf" ? q.answer : q.options[0]); col = isRight ? "rgba(61,220,151,.3)" : g === ARC.lane ? "rgba(255,107,107,.3)" : "rgba(255,255,255,.05)"; edge = isRight ? "#3DDC97" : g === ARC.lane ? "#FF6B6B" : "rgba(255,255,255,.2)"; }
        ctx.fillStyle = col; ctx.strokeStyle = edge; ctx.lineWidth = 2;
        roundRect(gx, ARC.gateY - gh / 2, gw, gh, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#EEF1FF"; wrapText(opts[g][0], gx + gw / 2, ARC.gateY, gw - 12, 17);
      }
      // ship
      var bob = Math.sin(ARC.t / 8) * 2;
      ctx.save(); ctx.translate(ARC.x, shipY + bob);
      if (ARC.flash > 0) { ctx.globalAlpha = .5 + .5 * Math.sin(ARC.flash); ARC.flash -= dt; }
      ctx.fillStyle = "rgba(255,181,71," + (.5 + Math.random() * .4) + ")"; ctx.beginPath(); ctx.moveTo(-7, 18); ctx.lineTo(0, 34 + Math.random() * 8); ctx.lineTo(7, 18); ctx.fill();
      ctx.fillStyle = "#E8ECFF"; ctx.beginPath(); ctx.moveTo(0, -24); ctx.quadraticCurveTo(14, -4, 11, 18); ctx.lineTo(-11, 18); ctx.quadraticCurveTo(-14, -4, 0, -24); ctx.fill();
      ctx.fillStyle = "#4DA3FF"; ctx.beginPath(); ctx.arc(0, -4, 5, 0, 7); ctx.fill();
      ctx.fillStyle = "#FF6FA8"; ctx.beginPath(); ctx.moveTo(-11, 8); ctx.lineTo(-20, 20); ctx.lineTo(-11, 18); ctx.fill(); ctx.beginPath(); ctx.moveTo(11, 8); ctx.lineTo(20, 20); ctx.lineTo(11, 18); ctx.fill();
      ctx.restore();
      // reach gate
      if (!ARC.answered && ARC.gateY >= shipY - 10) {
        ARC.answered = true;
        ARC.lane = Math.round(ARC.x / (W / n) - .5); ARC.lane = Math.max(0, Math.min(n - 1, ARC.lane));
        lanes.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
        var r = OC.grade(q, opts[ARC.lane][1]);
        if (!r.correct) ARC.flash = 16;
        done(r);
      }
      requestAnimationFrame(frame);
    }
    function roundRect(x, y, w, hh, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r); ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    requestAnimationFrame(frame);
  }

  // ---------- EXAM ----------
  function startExam() {
    RUN = { mode: "exam", ids: OC.buildExam(20), i: 0, answers: [], streak: 0 };
    examQuestion();
  }
  function examQuestion() {
    if (RUN.i >= RUN.ids.length) return finishRun();
    var found = OC.questionById(RUN.ids[RUN.i]), q = found.q;
    var body = h("div", { class: "stack" });
    screen(h("div", { class: "stack" },
      h("div", { class: "qhead" },
        h("button", { class: "icon-btn", "aria-label": "יציאה", onclick: function () { sfx.click(); showHome(); }, text: "✕" }),
        h("div", { class: "dots" }, RUN.ids.map(function (_, k) { return h("i", { class: k < RUN.i ? "done" : k === RUN.i ? "now" : "" }); })),
        h("span", { class: "streak num", text: (RUN.i + 1) + "/" + RUN.ids.length })),
      h("div", { class: "card stack" }, h("p", { class: "eyebrow", text: "🛰️ מבחן מרכז הבקרה · " + found.mission.name }), body)));
    var opts = h("div", { class: "opts" + (q.type === "tf" ? " tf" : "") });
    body.append(h("p", { class: "prompt", text: q.q }), opts);
    var list = q.type === "tf" ? [[true, "✔ נכון"], [false, "✘ לא נכון"]] : OC.shuffle(q.options).map(function (o) { return [o, o]; });
    list.forEach(function (p) {
      opts.append(h("button", { class: "opt", text: p[1], onclick: function (e) {
        e.currentTarget.classList.add("picked"); sfx.click();
        opts.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
        var r = OC.grade(q, p[0]); OC.recordAnswer(S, RUN.ids[RUN.i], r); RUN.answers.push({ id: RUN.ids[RUN.i], r: r, given: p[1] }); save();
        setTimeout(function () { RUN.i++; examQuestion(); }, 280);
      } }));
    });
    keyChoice(opts);
  }
  function finishExam() {
    var right = RUN.answers.filter(function (a) { return a.r.correct; }).length, pct = right / RUN.answers.length;
    S.exam = { best: Math.max(pct, S.exam ? S.exam.best : 0), last: pct, at: Date.now() };
    var xp = right * 30; addXp(xp); OC.markDay(S); save();
    var earned = OC.checkAchievements(S, { examPct: pct }); save();
    report("progress", { exam: pct, xp: S.xp });
    if (pct >= .9) { sfx.win(); burst(180); } else sfx.win();
    var byTopic = {};
    RUN.answers.forEach(function (a) { var m = OC.questionById(a.id).mission; var t = byTopic[m.id] || (byTopic[m.id] = { m: m, n: 0, ok: 0 }); t.n++; if (a.r.correct) t.ok++; });
    var wrong = RUN.answers.filter(function (a) { return !a.r.correct; });
    screen(h("div", { class: "stack" },
      h("div", { class: "card stack", style: "text-align:center" },
        h("p", { class: "eyebrow", text: "תוצאות מבחן מרכז הבקרה" }),
        h("div", { class: "big-patch", text: pct >= .9 ? "🎓" : pct >= .7 ? "🛰️" : "🔭" }),
        h("h2", { class: "num", text: Math.round(pct * 100) + "% · " + right + " מתוך " + RUN.answers.length }),
        h("p", { class: "soft", text: pct >= .9 ? "מוכן/ה למבחן! עוד סבב קטן ביום שלפני ישמור על זה." : pct >= .7 ? "קרוב! עברו על הטעויות למטה ונסו שוב מחר." : "התחלה טובה. עשו את המשימות של הנושאים החלשים ואז נסו שוב." }),
        h("div", { class: "mastery", style: "text-align:start" }, Object.keys(byTopic).map(function (k) {
          var t = byTopic[k], p = t.ok / t.n, c = p >= .9 ? "var(--good)" : p >= .6 ? "var(--accent)" : "var(--bad)";
          return h("div", { class: "m" }, h("span", { text: t.m.icon }), h("span", {}, h("span", { text: t.m.name }), h("span", { class: "bar", style: "display:block;margin-top:4px" }, h("i", { style: "width:" + Math.round(p * 100) + "%;background:" + c }))), h("b", { class: "num", text: t.ok + "/" + t.n }));
        })),
        h("div", { class: "row" },
          h("button", { class: "btn", onclick: function () { sfx.click(); showHome(); }, text: "לבסיס" }),
          h("button", { class: "btn primary", onclick: function () { sfx.click(); startExam(); }, text: "מבחן חדש ›" }))),
      wrong.length ? h("div", { class: "card stack" }, h("h3", { text: "מה לחזק – עם הסברים" }),
        wrong.map(function (a) { var q = OC.questionById(a.id).q; return h("div", { class: "feedback bad" }, h("span", { class: "ic", text: "💡" }), h("div", {}, h("b", { text: q.q }), h("p", { class: "soft", text: "ענית: " + a.given }), h("p", { text: q.why }))); })) : null));
    announceAwards(earned);
  }

  // ---------- AWARDS ----------
  function showAwards() {
    paintHud();
    var r = OC.rankFor(S.xp);
    var tm = OC.topicMastery(S);
    screen(h("div", { class: "stack" },
      h("div", { class: "card stack", style: "text-align:center" },
        h("div", { style: "font-size:56px", text: r.rank.icon }),
        h("h2", { text: r.rank.name }),
        h("p", { class: "soft num", text: S.xp.toLocaleString() + " XP" + (r.next ? " · עוד " + (r.next.xp - S.xp).toLocaleString() + " לדרגת " + r.next.name : " · הדרגה הגבוהה ביותר!") }),
        h("div", { class: "xpbar", style: "height:10px" }, h("i", { style: "width:" + Math.round(r.progress * 100) + "%" }))),
      h("div", { class: "card stack" }, h("h3", { text: "תגי משימה" }),
        h("div", { class: "ach" }, OC.MISSIONS.map(function (m) { var b = S.best[m.id]; return h("div", { class: b ? "" : "locked" }, h("div", { class: "i", text: b ? PATCH_ICON[b.patch] : m.icon }), h("b", { text: m.name }), h("small", { class: "num", text: b ? "שיא " + Math.round(b.acc * 100) + "%" : "עוד לא בוצעה" })); }))),
      h("div", { class: "card stack" }, h("h3", { text: "הישגים" }),
        h("div", { class: "ach" }, OC.ACHIEVEMENTS.map(function (a) { var got = S.achievements[a.id]; return h("div", { class: got ? "" : "locked" }, h("div", { class: "i", text: a.icon }), h("b", { text: a.name }), h("small", { text: a.desc })); }))),
      h("div", { class: "card stack" }, h("h3", { text: "שליטה בחומר לפי נושא" }),
        h("p", { class: "soft", style: "font-size:14px", text: "אחוז התשובות הנכונות בכל נושא, מכל הניסיונות." }),
        h("div", { class: "mastery" }, tm.map(function (t) {
          var p = t.pct, c = p == null ? "transparent" : p >= .9 ? "var(--good)" : p >= .6 ? "var(--accent)" : "var(--bad)";
          return h("div", { class: "m" }, h("span", { text: t.icon }), h("span", {}, h("span", { text: t.name }), h("span", { class: "bar", style: "display:block;margin-top:4px" }, h("i", { style: "width:" + Math.round((p || 0) * 100) + "%;background:" + c }))), h("b", { class: "num", text: p == null ? "—" : Math.round(p * 100) + "%" }));
        }))),
      h("button", { class: "btn primary wide", onclick: function () { sfx.click(); showHome(); }, text: "חזרה לבסיס" })));
  }

  showHome();
})();
