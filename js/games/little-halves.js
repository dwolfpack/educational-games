// חצי חצי — recognise a half and a quarter of a whole (pizza/pie).
import { quizGame, shuffle } from './_base.js';

function slice(cx, cy, r, a0, a1, fill) {
  const p = a => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `<path d="M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${large} 1 ${x1} ${y1} Z" fill="${fill}" stroke="var(--ink)" stroke-width="2"/>`;
}

// pie shaded/total, filled slices in brand color, rest pale
function pie(shaded, total) {
  const cx = 50, cy = 50, r = 44;
  let s = '';
  for (let i = 0; i < total; i++) {
    const a0 = (i / total) * 2 * Math.PI - Math.PI / 2;
    const a1 = ((i + 1) / total) * 2 * Math.PI - Math.PI / 2;
    s += slice(cx, cy, r, a0, a1, i < shaded ? 'var(--coral)' : 'var(--card)');
  }
  return `<svg viewBox="0 0 100 100" class="pie">${s}</svg>`;
}

const CHOICES = [
  { total: 2, shaded: 1, key: 'half' },      // חצי
  { total: 4, shaded: 1, key: 'quarter' },   // רבע
  { total: 4, shaded: 3, key: 'three' },     // שלושה רבעים
  { total: 1, shaded: 1, key: 'whole' },     // שלם
];

export default quizGame({
  id: 'little-halves', mode: 'little', skill: 'fractions',
  title: 'חצי חצי', icon: '🍕', color: '#ffb703',
  blurb: 'מצאו חצי ורבע',
  rounds: 6,
  makeQuestion(round) {
    // Alternate the target between a half and a quarter.
    const target = round % 2 === 0 ? 'half' : 'quarter';
    const word = target === 'half' ? 'חֲצִי' : 'רֶבַע';
    const options = CHOICES.map(c => ({
      html: pie(c.shaded, c.total),
      correct: c.key === target,
    }));
    return {
      promptHtml: `איזו פיצה צבועה <b>${word}</b>?`,
      options,
      columns: 2,
    };
  },
});
