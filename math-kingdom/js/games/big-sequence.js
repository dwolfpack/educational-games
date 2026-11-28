// פותר הרצפים — find the next number in the sequence (the hidden rule).
import { quizGame, randInt, pick, shuffle } from './_base.js';

function buildSequence(round) {
  const kind = round < 3 ? pick(['add', 'sub']) : pick(['add', 'sub', 'mul', 'square']);
  let seq = [], next, rule;
  if (kind === 'add') {
    const start = randInt(1, 9), step = randInt(2, 9);
    seq = [start, start + step, start + 2 * step, start + 3 * step];
    next = start + 4 * step; rule = `+${step}`;
  } else if (kind === 'sub') {
    const step = randInt(2, 8), start = step * 5 + randInt(0, 9);
    seq = [start, start - step, start - 2 * step, start - 3 * step];
    next = start - 4 * step; rule = `−${step}`;
  } else if (kind === 'mul') {
    const start = randInt(1, 4), ratio = randInt(2, 3);
    seq = [start, start * ratio, start * ratio ** 2, start * ratio ** 3];
    next = start * ratio ** 4; rule = `×${ratio}`;
  } else {
    seq = [1, 4, 9, 16]; next = 25; rule = 'מספרים ריבועיים';
  }
  return { seq, next, rule };
}

export default quizGame({
  id: 'big-sequence', mode: 'big', skill: 'logic',
  title: 'פותר הרצפים', icon: '🔢', color: '#f77f00',
  blurb: 'גלו את הכלל ומצאו את הבא',
  rounds: 8,
  makeQuestion(round) {
    const { seq, next } = buildSequence(round);
    const cars = seq.map(n => `<span class="seq-box">${n}</span>`).join('<span class="seq-arrow">←</span>') +
      '<span class="seq-arrow">←</span><span class="seq-box seq-next">?</span>';
    const distractors = new Set();
    while (distractors.size < 3) {
      const d = next + randInt(-6, 6);
      if (d !== next && d > 0) distractors.add(d);
    }
    return {
      promptHtml: 'מה המספר הבא ברצף?',
      note: `<div class="seq-line">${cars}</div>`,
      options: shuffle([{ html: String(next), correct: true },
        ...[...distractors].map(d => ({ html: String(d), correct: false }))]),
      columns: 4,
    };
  },
});
