// התאמת שברים — compare fractions and convert between fractions and decimals.
import { quizGame, randInt, pick, shuffle } from './_base.js';

// clean fraction/decimal pairs
const PAIRS = [
  [1, 2, 0.5], [1, 4, 0.25], [3, 4, 0.75], [1, 5, 0.2], [2, 5, 0.4],
  [3, 5, 0.6], [4, 5, 0.8], [1, 10, 0.1], [3, 10, 0.3], [7, 10, 0.7],
  [1, 3, null], [2, 3, null], [3, 8, null], [5, 8, null],
];
const frac = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;

export default quizGame({
  id: 'big-fractions', mode: 'big', skill: 'fractions',
  title: 'התאמת שברים', icon: '🍰', color: '#ff6b6b',
  blurb: 'השוו והמירו שברים ועשרונים',
  rounds: 8,
  makeQuestion(round) {
    const type = round % 2 === 0 ? 'compare' : 'convert';

    if (type === 'compare') {
      let [n1, d1] = pick(PAIRS), [n2, d2] = pick(PAIRS);
      while (n1 / d1 === n2 / d2) { [n2, d2] = pick(PAIRS); }
      const bigger = n1 / d1 > n2 / d2 ? [n1, d1] : [n2, d2];
      return {
        promptHtml: 'איזה שבר <b>גדול</b> יותר?',
        options: shuffle([
          { html: frac(n1, d1), correct: bigger[0] === n1 && bigger[1] === d1 },
          { html: frac(n2, d2), correct: bigger[0] === n2 && bigger[1] === d2 },
        ]),
        columns: 2,
      };
    }

    // convert fraction -> decimal (only clean ones)
    const clean = PAIRS.filter(p => p[2] !== null);
    const [n, d, v] = pick(clean);
    const distractors = new Set();
    while (distractors.size < 3) {
      const delta = pick([-0.5, -0.25, -0.2, -0.1, 0.1, 0.2, 0.25, 0.5]);
      const cand = Math.round((v + delta) * 100) / 100;
      if (cand > 0 && cand < 1 && cand !== v) distractors.add(cand);
    }
    return {
      promptHtml: `לאיזה מספר עשרוני שווה ${frac(n, d)}?`,
      options: shuffle([{ html: String(v), correct: true },
        ...[...distractors].map(x => ({ html: String(x), correct: false }))]),
      columns: 4,
    };
  },
});
