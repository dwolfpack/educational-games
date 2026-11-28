// המספר החסר — find the missing number in the equation (algebra readiness).
import { quizGame, randInt, pick, shuffle } from './_base.js';

export default quizGame({
  id: 'big-missing', mode: 'big', skill: 'logic',
  title: 'המספר החסר', icon: '❓', color: '#2ec4b6',
  blurb: 'מצאו את המספר החסר',
  rounds: 8,
  makeQuestion(round) {
    const op = round < 3 ? pick(['+', '−']) : pick(['+', '−', '×', '÷']);
    let a, b, result, missing, expr;
    const box = '<span class="miss-box">?</span>';
    if (op === '+') { a = randInt(2, 30); b = randInt(2, 30); result = a + b; missing = b; expr = `${a} + ${box} = ${result}`; }
    else if (op === '−') { a = randInt(10, 40); b = randInt(1, a); result = a - b; missing = b; expr = `${a} − ${box} = ${result}`; }
    else if (op === '×') { a = randInt(2, 9); b = randInt(2, 9); result = a * b; missing = b; expr = `${a} × ${box} = ${result}`; }
    else { b = randInt(2, 9); missing = randInt(2, 9); a = b * missing; result = missing; expr = `${a} ÷ ${b} = ${box}`; }

    const distractors = new Set();
    while (distractors.size < 3) {
      const d = missing + randInt(-5, 5);
      if (d >= 0 && d !== missing) distractors.add(d);
    }
    return {
      promptHtml: `<span class="expr">${expr}</span>`,
      note: 'איזה מספר צריך להיכנס במקום הסימן?',
      options: shuffle([{ html: String(missing), correct: true },
        ...[...distractors].map(d => ({ html: String(d), correct: false }))]),
      columns: 4,
    };
  },
});
