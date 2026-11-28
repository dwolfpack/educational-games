// Content and logic checks for Orbit Command. Run: node games/orbit-command/tests/sim.js
const OC = require("../logic.js");
let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; console.log("✗ " + msg); } };

const ids = new Set();
OC.MISSIONS.forEach((m) => {
  ok(!ids.has(m.id), "unique mission id " + m.id); ids.add(m.id);
  ok(m.questions.length >= 5, m.id + " has at least 5 questions");
  m.questions.forEach((q, i) => {
    const tag = m.id + ":" + i;
    ok(typeof q.q === "string" && q.q.length > 5, tag + " has a prompt");
    ok(typeof q.why === "string" && q.why.length > 10, tag + " has an explanation");
    if (q.type === "mcq") {
      ok(q.options.length >= 3 && new Set(q.options).size === q.options.length, tag + " mcq has 3+ distinct options");
      ok(OC.grade(q, q.options[0]).correct && !OC.grade(q, q.options[1]).correct, tag + " mcq grading");
      if (m.arcade) ok(q.options.length <= 3, tag + " arcade mcq has at most 3 gates");
    } else if (q.type === "tf") {
      ok(typeof q.answer === "boolean", tag + " tf answer is boolean");
    } else if (q.type === "order") {
      ok(new Set(q.items).size === q.items.length && q.items.length >= 3, tag + " order items distinct");
      ok(OC.grade(q, q.items).correct, tag + " order grading accepts correct order");
      ok(!OC.grade(q, q.items.slice().reverse()).correct, tag + " order grading rejects reverse");
    } else if (q.type === "sort") {
      ok(q.bins.length === 2 && q.items.every((it) => it[1] === 0 || it[1] === 1), tag + " sort bins valid");
      ok(q.items.some((it) => it[1] === 0) && q.items.some((it) => it[1] === 1), tag + " sort uses both bins");
    } else if (q.type === "match") {
      ok(new Set(q.pairs.map((p) => p[0])).size === q.pairs.length && new Set(q.pairs.map((p) => p[1])).size === q.pairs.length, tag + " match sides distinct");
    } else ok(false, tag + " unknown type " + q.type);
  });
});

// Syllabus facts that must stay correct
const all = JSON.stringify(OC.MISSIONS);
["13.8", "הקבוצה המקומית", "ספירלה שטוחה", "100,000 שנות אור", "150 מיליון", "9.5 טריליון", "300,000", "4.37", "2.4 מיליון", "סופרנובה", "ענק אדום", "כוכב ננסי", "היתוך תרמו־גרעיני", "ברזל וצורן", "בין מאדים לצדק", "שישית", "88", "יממה", "6,000"]
  .forEach((f) => ok(all.includes(f), "syllabus fact present: " + f));
const planets = OC.mission("planets").questions[0].items.join(",");
ok(planets === "חמה,נגה,ארץ,מאדים,צדק,שבתאי,אוראנוס,נפטון", "planet order is correct");

// State, XP, ranks, patches, achievements
const S = OC.newState();
ok(OC.rankFor(0).rank.name === OC.RANKS[0].name && OC.rankFor(2500).next === null, "rank bounds");
ok(OC.patchFor(1) === "gold" && OC.patchFor(.85) === "silver" && OC.patchFor(.5) === "bronze", "patch thresholds");
OC.recordAnswer(S, "bigbang:1", { correct: false, score: 0 });
ok(OC.reviewList(S).includes("bigbang:1"), "wrong answer goes to review");
OC.recordAnswer(S, "bigbang:1", { correct: true, score: 1 });
ok(!OC.reviewList(S).includes("bigbang:1") && S.fixed === 1, "fixing removes from review");
const res = OC.finishMission(S, "bigbang", [1, 1, 1, 1, 1]);
ok(res.patch === "gold", "perfect run earns gold");
OC.finishMission(S, "bigbang", [0, 0, 1, 0, 0]);
ok(S.best.bigbang.patch === "gold", "a worse run never downgrades the best patch");
const got = OC.checkAchievements(S, { streak: 8, flawlessMission: true });
ok(got.includes("first") && got.includes("streak8") && got.includes("flawless"), "achievements awarded");
ok(OC.checkAchievements(S, { streak: 8 }).length === 0, "achievements awarded once");

// Exam covers every topic with single-answer questions only
for (let run = 0; run < 50; run++) {
  const ex = OC.buildExam(20);
  ok(ex.length === 20 && new Set(ex).size === 20, "exam has 20 unique questions");
  OC.MISSIONS.forEach((m) => ok(ex.some((id) => id.startsWith(m.id + ":")), "exam covers " + m.id));
  ok(ex.every((id) => ["mcq", "tf"].includes(OC.questionById(id).q.type)), "exam uses mcq/tf only");
}
ok(OC.daysUntil("2026-12-02", new Date(2026, 10, 28)) === 4, "countdown math");

const total = OC.MISSIONS.reduce((a, m) => a + m.questions.length, 0);
console.log(fails ? `${fails} check(s) failed` : `All checks passed · ${OC.MISSIONS.length} missions, ${total} questions`);
process.exit(fails ? 1 : 0);
