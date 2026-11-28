// כמה כסף — count the coins (Israeli shekel) and pick the total.
import { quizGame, randInt, shuffle, pick } from './_base.js';

const COINS = [1, 2, 5]; // shekel coin values used

function coinTokens(coins) {
  return `<div class="coins">${coins.map(v =>
    `<span class="coin coin-${v}">${v}<small>₪</small></span>`).join('')}</div>`;
}

export default quizGame({
  id: 'little-money', mode: 'little', skill: 'core',
  title: 'כמה כסף?', icon: '🪙', color: '#ffd23f',
  blurb: 'ספרו את המטבעות',
  rounds: 8,
  makeQuestion(round) {
    const n = round < 3 ? randInt(2, 3) : randInt(3, 5);
    const values = round < 3 ? [1, 2] : COINS;
    const coins = Array.from({ length: n }, () => pick(values));
    const total = coins.reduce((a, b) => a + b, 0);
    const options = new Set([total]);
    while (options.size < 4) {
      const d = total + randInt(-4, 4);
      if (d > 0 && d !== total) options.add(d);
    }
    return {
      promptHtml: 'כמה שקלים יש כאן?',
      note: coinTokens(coins),
      options: shuffle([...options]).map(v => ({ html: `${v} ₪`, correct: v === total })),
      columns: 4,
    };
  },
});
