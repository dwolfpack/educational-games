// שעון — read the analog clock (o'clock and half past).
import { quizGame, randInt, shuffle, pick } from './_base.js';

function clockSVG(h, m) {
  const cx = 60, cy = 60;
  const hand = (len, deg, w, color) => {
    const rad = (deg * Math.PI) / 180;
    const x = cx + len * Math.sin(rad), y = cy - len * Math.cos(rad);
    return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
  };
  let ticks = '';
  for (let i = 0; i < 12; i++) {
    const rad = (i * 30 * Math.PI) / 180;
    const x1 = cx + 48 * Math.sin(rad), y1 = cy - 48 * Math.cos(rad);
    const x2 = cx + 54 * Math.sin(rad), y2 = cy - 54 * Math.cos(rad);
    ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--ink)" stroke-width="2"/>`;
  }
  const hourAngle = ((h % 12) + m / 60) * 30;
  const minAngle = m * 6;
  return `<svg viewBox="0 0 120 120" class="clock-svg">
    <circle cx="${cx}" cy="${cy}" r="56" fill="var(--card)" stroke="var(--brand)" stroke-width="4"/>
    ${ticks}
    ${hand(30, hourAngle, 5, 'var(--ink)')}
    ${hand(44, minAngle, 3, 'var(--coral)')}
    <circle cx="${cx}" cy="${cy}" r="4" fill="var(--ink)"/>
  </svg>`;
}

const fmt = (h, m) => `${h}:${m === 0 ? '00' : '30'}`;

export default quizGame({
  id: 'little-clock', mode: 'little', skill: 'logic',
  title: 'מה השעה?', icon: '🕐', color: '#6b4de6',
  blurb: 'קראו את השעון',
  rounds: 8,
  makeQuestion(round) {
    const h = randInt(1, 12);
    const m = round < 3 ? 0 : pick([0, 30]);
    const answer = fmt(h, m);
    const options = new Set([answer]);
    while (options.size < 4) {
      const dh = ((h + randInt(-3, 3) + 11) % 12) + 1;
      const dm = pick([0, 30]);
      options.add(fmt(dh, dm));
    }
    return {
      promptHtml: 'מה השעה?',
      note: `<div class="clock-hero">${clockSVG(h, m)}</div>`,
      options: shuffle([...options]).map(t => ({ html: t, correct: t === answer })),
      columns: 4,
    };
  },
});
