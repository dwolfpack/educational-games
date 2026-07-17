// רכבת הדפוסים — what comes next in the pattern.
import { quizGame, pick, shuffle, randInt } from './_base.js';

const ICONS = ['🔴', '🟡', '🔵', '🟢', '🟣', '🟠'];
const SHAPES = ['🔺', '⬛', '⭐', '❤️', '🌙'];

// Build a repeating pattern like A B A B ... or A A B A A B ...
function makePattern(round) {
  const set = pick([ICONS, SHAPES]);
  const pool = shuffle(set);
  const kind = round < 3 ? 'ab' : pick(['ab', 'abc', 'aab']);
  let unit;
  if (kind === 'ab') unit = [pool[0], pool[1]];
  else if (kind === 'abc') unit = [pool[0], pool[1], pool[2]];
  else unit = [pool[0], pool[0], pool[1]];
  const reps = 3;
  const seq = [];
  for (let i = 0; i < reps; i++) seq.push(...unit);
  const answer = unit[seq.length % unit.length]; // next in cycle
  return { seq, answer, pool: set };
}

export default quizGame({
  id: 'little-pattern', mode: 'little', skill: 'logic',
  title: 'רכבת הדפוסים', icon: '🚂', color: '#2ec4b6',
  blurb: 'מה בא אחר כך?',
  rounds: 8,
  makeQuestion(round) {
    const { seq, answer, pool } = makePattern(round);
    const cars = seq.map(s => `<span class="pat-car">${s}</span>`).join('') +
      `<span class="pat-car pat-next">?</span>`;
    const distractors = shuffle(pool.filter(s => s !== answer)).slice(0, 3);
    return {
      promptHtml: `מה בא אחר כך ברכבת?`,
      note: `<div class="pattern-train">${cars}</div>`,
      options: shuffle([{ html: answer, correct: true },
        ...distractors.map(d => ({ html: d, correct: false }))]),
      columns: 4,
    };
  },
});
