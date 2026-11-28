// אחוזים — simple percentages of a number.
import { quizGame, randInt, pick, shuffle } from './_base.js';

export default quizGame({
  id: 'big-percent', mode: 'big', skill: 'fractions',
  title: 'אחוזים', icon: '％', color: '#ff6b6b',
  blurb: 'חשבו אחוזים ממספר',
  rounds: 8,
  makeQuestion(round) {
    const pct = round < 3 ? pick([50, 10, 25]) : pick([10, 20, 25, 50, 75]);
    // choose a base that divides cleanly by the percent
    const step = pct === 25 || pct === 75 ? 4 : pct === 20 ? 5 : 10;
    const base = step * randInt(2, 12);
    const answer = Math.round((pct / 100) * base);
    const distractors = new Set();
    while (distractors.size < 3) {
      const d = answer + pick([-answer, base - answer, randInt(-8, 8)]);
      if (d >= 0 && d !== answer) distractors.add(d);
    }
    return {
      promptHtml: `<span class="expr">${pct}% מתוך ${base}</span>`,
      note: `כמה זה ${pct}% מ-${base}?`,
      options: shuffle([{ html: String(answer), correct: true },
        ...[...distractors].slice(0, 3).map(d => ({ html: String(d), correct: false }))]),
      columns: 4,
    };
  },
});
