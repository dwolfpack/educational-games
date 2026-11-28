// ספירת חברים — count the objects (up to 20).
import { quizGame, randInt, pick, shuffle } from './_base.js';

const CRITTERS = ['🐣', '🐢', '🐝', '🦋', '🐞', '🐠', '🌸', '🍎', '⭐', '🎈'];

export default quizGame({
  id: 'little-count', mode: 'little', skill: 'core',
  title: 'ספירת חברים', icon: '🐣', color: '#ffd23f',
  blurb: 'ספרו כמה חברים יש',
  rounds: 8,
  makeQuestion(round) {
    const max = round < 3 ? 6 : round < 6 ? 12 : 20;
    const n = randInt(1, max);
    const critter = pick(CRITTERS);
    const grid = Array.from({ length: n }, () => `<span>${critter}</span>`).join('');
    const distractors = new Set();
    while (distractors.size < 3) {
      const d = n + randInt(-3, 3);
      if (d >= 1 && d !== n) distractors.add(d);
    }
    const options = [{ html: String(n), correct: true },
      ...[...distractors].map(d => ({ html: String(d), correct: false }))];
    return {
      promptHtml: `כמה ${critter} יש?`,
      note: `<div class="count-grid">${grid}</div>`,
      options,
      columns: 4,
    };
  },
});
