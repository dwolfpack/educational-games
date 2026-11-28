// גדול או קטן — compare two amounts (numbers or groups of objects).
import { quizGame, randInt, pick } from './_base.js';

const OBJ = ['🍓', '🐥', '🎈', '🌼', '🍬'];

export default quizGame({
  id: 'little-compare', mode: 'little', skill: 'logic',
  title: 'גדול או קטן', icon: '⚖️', color: '#f77f00',
  blurb: 'מי גדול ומי קטן?',
  rounds: 8,
  makeQuestion(round) {
    const cap = round < 4 ? 10 : 20;
    let a = randInt(1, cap), b = randInt(1, cap);
    while (a === b) b = randInt(1, cap);
    const asksBigger = Math.random() < 0.5;
    const withPics = round < 4;
    const obj = pick(OBJ);
    const card = n => withPics
      ? `<div class="cmp-card"><div class="cmp-pics">${Array.from({ length: n }, () => obj).join('')}</div><div class="cmp-num">${n}</div></div>`
      : `<div class="cmp-card"><div class="cmp-num big">${n}</div></div>`;
    const bigger = Math.max(a, b);
    const target = asksBigger ? bigger : Math.min(a, b);
    return {
      promptHtml: asksBigger ? 'איזו קבוצה <b>גדולה</b> יותר?' : 'איזו קבוצה <b>קטנה</b> יותר?',
      options: [
        { html: card(a), correct: a === target },
        { html: card(b), correct: b === target },
      ],
      columns: 2,
    };
  },
});
