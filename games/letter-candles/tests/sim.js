// Content and logic checks for Candles of Letters. Run: node games/letter-candles/tests/sim.js
const LC = require("../logic.js");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("✗ " + m); } };
const sound = (o) => o.kind === "word" ? "w:" + o.text : o.letter + ":" + (o.vowel === "shva" ? "e" : o.vowel);

ok(LC.NIGHTS.length === 8, "eight nights");
LC.NIGHTS.forEach((nt) => ok(LC.itemsForNight(nt.n) === 2 * nt.n, "night " + nt.n + " has 2 readings per candle"));
// letters never share a sound
const banned = [["ט", "ת"], ["כ", "ח"], ["ק", "כ"], ["ס", "שׂ"], ["א", "ע"]];
const chars = LC.LETTERS.map((l) => l.ch[0]);
banned.forEach(([a, b]) => ok(!(chars.includes(a) && chars.includes(b)), "no sound-alike pair " + a + "/" + b));
ok(new Set(LC.LETTERS.map((l) => l.id)).size === LC.LETTERS.length, "letter ids unique");

// Many generated nights: targets are among options, options are distinct and never sound alike
for (let seed = 1; seed <= 400; seed++) {
  const n = (seed % 8) + 1, nt = LC.NIGHTS[n - 1];
  const items = LC.buildNight(n, seed % 3 ? [] : ["s:m-a", "s:l-i", "w:נֵר", "s:r-shva"], seed);
  ok(items.length === LC.itemsForNight(n), `night ${n} item count`);
  items.forEach((it, k) => {
    ok(it.options.length === nt.choices, `night ${n} item ${k} has ${nt.choices} choices`);
    ok(it.options.some((o) => o.text === it.target.text), `night ${n} item ${k} target among options`);
    ok(new Set(it.options.map((o) => o.text)).size === it.options.length, `night ${n} options distinct`);
    ok(new Set(it.options.map(sound)).size === it.options.length, `night ${n} item ${k} options all sound different: ${it.options.map((o) => o.text).join(" ")}`);
    if (it.target.kind === "syl") {
      if (nt.vowels) ok(nt.vowels.includes(it.target.vowel) || (nt.mix || []).includes(it.target.vowel), `night ${n} target vowel allowed`);
      it.options.forEach((o) => ok(!nt.mix || nt.mix.includes(o.vowel), `night ${n} distractor vowel ${o.vowel} allowed`));
    } else ok(nt.words, `night ${n} words only on word nights`);
  });
  for (let k = 1; k < items.length - 1; k++) ok(items[k].target.text !== items[k - 1].target.text, `night ${n} no immediate repeat`);
}
// Night 1 practises only the "a" sound; night 6 is about shva and never pairs it with segol/tsere
LC.buildNight(1, [], 7).forEach((it) => ok(it.options.every((o) => o.vowel === "a"), "night 1 only a-sound"));
LC.buildNight(6, [], 9).forEach((it) => ok(it.target.vowel === "shva" && !it.options.some((o) => o.vowel === "e"), "night 6 targets shva, no e distractors"));
// Speech strings
ok(LC.syllable(LC.LETTERS[7], "a").say === "מָה", "say string for מָ");
ok(LC.syllable(LC.LETTERS[7], "i").say === "מִי", "say string for מִ");
// Progress
const S = LC.newState();
ok(LC.nightUnlocked(S, 1) && !LC.nightUnlocked(S, 2), "only night 1 open at start");
const r = LC.finishNight(S, 1, [true, true]);
ok(r.perfect && r.stars === 2 && r.sticker === LC.STICKERS[0] && LC.nightUnlocked(S, 2), "finishing night 1 gives stars, sticker, unlocks night 2");
ok(LC.finishNight(S, 1, [false, true]).sticker === null && S.nights[1].perfect, "replay keeps sticker and perfect");
const t = LC.syllable(LC.LETTERS[0], "o");
LC.noteMiss(S, t); ok(S.review.includes("s:b-o"), "miss goes to review");
LC.noteFixed(S, t); ok(!S.review.includes("s:b-o"), "fix removes from review");
console.log(fails ? `${fails} check(s) failed` : "All checks passed · 8 nights, " + LC.LETTERS.length + " letters, " + LC.WORDS.length + " words");
process.exit(fails ? 1 : 0);
