/* Candles of Letters (נרות האותיות) — pure logic, no DOM. Shared by the UI and the Node tests.
 * First-grade Hebrew decoding with nikkud: hear a syllable or word, tap the matching written one,
 * and a Hanukkah candle lights. Eight nights, one vowel sound at a time, ending with shva and words.
 */
(function (root) {
  "use strict";

  // Letters with one clear sound each, so a choice set never holds two letters that sound alike
  // (no ט/ת, כ/ח, ק/כּ, ס/שׂ, א/ע, ב/ו pairs). בּ and פּ always carry a dagesh.
  var DAGESH = "ּ", SHIN_DOT = "ׁ";
  var LETTERS = [
    { id: "b", ch: "ב" + DAGESH }, { id: "g", ch: "ג" }, { id: "d", ch: "ד" }, { id: "h", ch: "ה" },
    { id: "z", ch: "ז" }, { id: "y", ch: "י" }, { id: "l", ch: "ל" }, { id: "m", ch: "מ" },
    { id: "n", ch: "נ" }, { id: "s", ch: "ס" }, { id: "p", ch: "פ" + DAGESH }, { id: "ts", ch: "צ" },
    { id: "k", ch: "ק" }, { id: "r", ch: "ר" }, { id: "sh", ch: "ש" + SHIN_DOT }, { id: "t", ch: "ת" }
  ];

  // Vowel sounds. `marks` are the written forms (any of them is right for that sound);
  // `say` builds a string that Hebrew speech engines read reliably as that one syllable.
  var V = {
    a:    { name: "קָמָץ / פַּתָּח", marks: ["ָ", "ַ"], say: function (c) { return c + "ָ" + "ה"; } },
    i:    { name: "חִירִיק", marks: ["ִ"], say: function (c) { return c + "ִ" + "י"; } },
    e:    { name: "סֶגּוֹל / צֵירֵה", marks: ["ֶ", "ֵ"], say: function (c) { return c + "ֶ" + "ה"; } },
    o:    { name: "חוֹלָם", marks: ["וֹ"], say: function (c) { return c + "וֹ"; } },
    u:    { name: "שׁוּרוּק", marks: ["וּ"], say: function (c) { return c + "וּ"; } },
    shva: { name: "שְׁוָא", marks: ["ְ"], say: function (c) { return c + "ֶ" + "ה"; } }
  };
  // Two sounds that the ear can't tell apart must never share a choice set.
  function sameSound(a, b) { var s = function (v) { return v === "shva" ? "e" : v; }; return s(a) === s(b); }

  function syllable(letter, vowel, markIndex) {
    var mk = V[vowel].marks[(markIndex || 0) % V[vowel].marks.length];
    return { kind: "syl", letter: letter.id, vowel: vowel, text: letter.ch + mk, say: V[vowel].say(letter.ch) };
  }

  // Hanukkah words, fully pointed. `pic` is shown once the word is read correctly.
  var WORDS = [
    { text: "נֵר", pic: "🕯️", en: "candle" },
    { text: "נֵס", pic: "✨", en: "miracle" },
    { text: "אוֹר", pic: "💡", en: "light" },
    { text: "שֶׁמֶן", pic: "🫒", en: "oil" },
    { text: "פַּךְ", pic: "🏺", en: "jug" },
    { text: "סְבִיבוֹן", pic: "🌀", en: "dreidel" },
    { text: "לְבִיבָה", pic: "🥞", en: "latke" },
    { text: "סֻפְגָּנִיָּה", pic: "🍩", en: "doughnut" },
    { text: "שַׁמָּשׁ", pic: "🕯️", en: "helper candle" },
    { text: "מַכַּבִּים", pic: "🛡️", en: "Maccabees" },
    { text: "חֲנֻכִּיָּה", pic: "🕎", en: "hanukkiah" },
    { text: "מַתָּנָה", pic: "🎁", en: "present" }
  ].map(function (w) { return { kind: "word", text: w.text, say: w.text, pic: w.pic, en: w.en }; });

  // The eight nights. `vowels`: the target sounds; `mix`: sounds that may appear as distractors.
  var NIGHTS = [
    { n: 1, title: "קָמָץ וּפַתָּח", hint: "אָ – פותחים את הפה", vowels: ["a"], mix: ["a"], choices: 2 },
    { n: 2, title: "חִירִיק", hint: "אִי – נקודה אחת למטה", vowels: ["i"], mix: ["a", "i"], choices: 3 },
    { n: 3, title: "סֶגּוֹל וְצֵירֵה", hint: "אֶ – שלוש או שתי נקודות", vowels: ["e"], mix: ["a", "i", "e"], choices: 3 },
    { n: 4, title: "חוֹלָם", hint: "אוֹ – נקודה למעלה על הוו", vowels: ["o"], mix: ["a", "i", "e", "o"], choices: 3 },
    { n: 5, title: "שׁוּרוּק", hint: "אוּ – נקודה בבטן של הוו", vowels: ["u"], mix: ["a", "i", "o", "u"], choices: 3 },
    { n: 6, title: "שְׁוָא", hint: "אְ – שתי נקודות זו מעל זו", vowels: ["shva"], mix: ["a", "i", "o", "u", "shva"], choices: 3 },
    { n: 7, title: "מילים של חנוכה", hint: "קוראים מילה שלמה", words: true, choices: 3 },
    { n: 8, title: "הלילה הגדול", hint: "הכול ביחד!", vowels: ["a", "i", "e", "o", "u", "shva"], mix: ["a", "i", "e", "o", "u", "shva"], words: true, choices: 3 }
  ];
  // Each candle needs two readings: one lights a spark, two make a full flame.
  function itemsForNight(n) { return 2 * n; }

  var STICKERS = ["🕯️", "🌀", "🍩", "🫒", "🥞", "🏺", "🎁", "🕎"];

  // ---------- helpers ----------
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function shuffle(a, r) { r = r || Math.random; a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pickOne(a, r) { return a[Math.floor((r || Math.random)() * a.length)]; }

  // Build one challenge: a target plus distractors that never sound the same as the target or each other.
  function makeSyllableChallenge(night, r, focus) {
    r = r || Math.random;
    var vowel = focus && focus.vowel || pickOne(night.vowels, r);
    var letter = focus && focus.letter ? LETTERS.filter(function (l) { return l.id === focus.letter; })[0] : pickOne(LETTERS, r);
    var target = syllable(letter, vowel, Math.floor(r() * 2));
    var opts = [target];
    var guard = 0;
    while (opts.length < night.choices && guard++ < 200) {
      // half the time: same letter, other vowel (reading the mark); otherwise: other letter, same vowel
      var useSameLetter = night.mix.length > 1 && r() < .6;
      var d = useSameLetter
        ? syllable(letter, pickOne(night.mix, r), Math.floor(r() * 2))
        : syllable(pickOne(LETTERS, r), vowel, Math.floor(r() * 2));
      var clash = opts.some(function (o) { return o.text === d.text || (o.letter === d.letter && sameSound(o.vowel, d.vowel)); });
      if (!clash) opts.push(d);
    }
    return { target: target, options: shuffle(opts, r) };
  }
  function makeWordChallenge(night, r, focusText) {
    r = r || Math.random;
    var target = focusText ? WORDS.filter(function (w) { return w.text === focusText; })[0] : pickOne(WORDS, r);
    var others = shuffle(WORDS.filter(function (w) { return w.text !== target.text && w.pic !== target.pic; }), r).slice(0, night.choices - 1);
    return { target: target, options: shuffle([target].concat(others), r) };
  }

  // A whole night's queue. Items missed on earlier nights come back first (spaced review).
  function buildNight(n, review, seed) {
    var night = NIGHTS[n - 1], r = rng(seed || Date.now()), count = itemsForNight(n), out = [];
    var rev = (review || []).slice(0, Math.floor(count / 3));
    rev.forEach(function (key) {
      if (key.indexOf("w:") === 0 && night.words) out.push(makeWordChallenge(night, r, key.slice(2)));
      else if (key.indexOf("s:") === 0 && night.vowels) {
        var p = key.slice(2).split("-");
        if (night.mix.indexOf(p[1]) !== -1) out.push(makeSyllableChallenge({ vowels: [p[1]], mix: night.mix, choices: night.choices }, r, { letter: p[0], vowel: p[1] }));
      }
    });
    while (out.length < count) {
      var useWord = night.words && (!night.vowels || r() < .4);
      var c, tries = 0, prev = out.length ? out[out.length - 1].target.text : null;
      // never the same target twice in a row
      do { c = useWord ? makeWordChallenge(night, r) : makeSyllableChallenge(night, r); } while (c.target.text === prev && ++tries < 30);
      out.push(c);
    }
    return out;
  }
  function keyOf(target) { return target.kind === "word" ? "w:" + target.text : "s:" + target.letter + "-" + target.vowel; }

  // ---------- progress ----------
  function newState() { return { v: 1, nights: {}, stars: 0, review: [], stickers: [] }; }
  function nightUnlocked(state, n) { return n === 1 || !!state.nights[n - 1]; }
  // result per item: true = right first time
  function finishNight(state, n, firstTry) {
    var right = firstTry.filter(Boolean).length;
    var stars = right; // already added to state.stars one by one as they were earned

    var prev = state.nights[n];
    var perfect = right === firstTry.length;
    state.nights[n] = { best: Math.max(prev ? prev.best : 0, right / firstTry.length), perfect: (prev && prev.perfect) || perfect, plays: (prev ? prev.plays : 0) + 1 };
    var newSticker = null;
    if (state.stickers.indexOf(STICKERS[n - 1]) === -1) { state.stickers.push(STICKERS[n - 1]); newSticker = STICKERS[n - 1]; }
    return { stars: stars, perfect: perfect, sticker: newSticker };
  }
  function noteMiss(state, target) { var k = keyOf(target); if (state.review.indexOf(k) === -1) state.review.push(k); if (state.review.length > 30) state.review.shift(); }
  function noteFixed(state, target) { var k = keyOf(target); var i = state.review.indexOf(k); if (i !== -1) state.review.splice(i, 1); }

  var api = {
    LETTERS: LETTERS, V: V, WORDS: WORDS, NIGHTS: NIGHTS, STICKERS: STICKERS,
    itemsForNight: itemsForNight, sameSound: sameSound, syllable: syllable, rng: rng, shuffle: shuffle,
    makeSyllableChallenge: makeSyllableChallenge, makeWordChallenge: makeWordChallenge, buildNight: buildNight, keyOf: keyOf,
    newState: newState, nightUnlocked: nightUnlocked, finishNight: finishNight, noteMiss: noteMiss, noteFixed: noteFixed
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.LC = api;
})(this);
