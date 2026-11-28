// חיבור וחיסור — add & subtract within 20, shown with objects.
import { quizGame, randInt, pick } from './_base.js';

const OBJ = ['🍎', '🍌', '🐟', '🌷', '🍪', '⚽'];

export default quizGame({
  id: 'little-addsub', mode: 'little', skill: 'core',
  title: 'חיבור וחיסור', icon: '➕', color: '#ff6b6b',
  blurb: 'חברו וחסרו עד 20',
  rounds: 8,
  makeQuestion(round) {
    const cap = round < 4 ? 10 : 20;
    const isAdd = Math.random() < 0.5;
    let a, b, answer, promptHtml, note;
    const obj = pick(OBJ);
    const row = k => `<span class="addsub-row">${Array.from({ length: k }, () => `<span>${obj}</span>`).join('')}</span>`;
    if (isAdd) {
      a = randInt(1, cap - 1);
      b = randInt(1, cap - a);
      answer = a + b;
      note = `${row(a)}<span class="addsub-op">+</span>${row(b)}`;
      promptHtml = `כמה זה ${a} + ${b}?`;
    } else {
      a = randInt(2, cap);
      b = randInt(1, a - 1);
      answer = a - b;
      note = `${row(a)}<span class="addsub-op">−</span>${row(b)}`;
      promptHtml = `כמה זה ${a} − ${b}?`;
    }
    const distractors = new Set();
    while (distractors.size < 3) {
      const d = answer + randInt(-3, 3);
      if (d >= 0 && d !== answer) distractors.add(d);
    }
    return {
      promptHtml,
      note: `<div class="addsub">${note}</div>`,
      options: [{ html: String(answer), correct: true },
        ...[...distractors].map(d => ({ html: String(d), correct: false }))],
      columns: 4,
    };
  },
});
