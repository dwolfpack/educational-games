// סדר הפעולות — order of operations (× and ÷ before + and −).
import { quizGame, randInt, pick, shuffle } from './_base.js';

export default quizGame({
  id: 'big-orderops', mode: 'big', skill: 'core',
  title: 'סדר הפעולות', icon: '🧮', color: '#6b4de6',
  blurb: 'כפל וחילוק לפני חיבור וחיסור',
  rounds: 8,
  makeQuestion(round) {
    // a  <op1: + or ->  b  <×>  c    (multiplication binds first)
    const b = randInt(2, 9), c = randInt(2, 9);
    const a = randInt(2, 20);
    const op1 = pick(['+', '−']);
    const prod = b * c;
    const correct = op1 === '+' ? a + prod : a - prod;
    // classic mistake: evaluate left-to-right
    const naive = op1 === '+' ? (a + b) * c : (a - b) * c;

    const expr = `${a} ${op1} ${b} × ${c}`;
    const distractors = new Set();
    if (naive !== correct) distractors.add(naive);
    while (distractors.size < 3) {
      const d = correct + randInt(-6, 6);
      if (d !== correct) distractors.add(d);
    }
    return {
      promptHtml: `<span class="expr">${expr}</span>`,
      note: 'זכרו: קודם כפל, אחר כך חיבור וחיסור',
      options: shuffle([{ html: String(correct), correct: true },
        ...[...distractors].slice(0, 3).map(d => ({ html: String(d), correct: false }))]),
      columns: 4,
    };
  },
});
