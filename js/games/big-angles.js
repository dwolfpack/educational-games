// אלוף הזוויות — classify and estimate angles.
import { quizGame, randInt, shuffle, pick } from './_base.js';

function angleSVG(deg) {
  const cx = 60, cy = 90, r = 70;
  const rad = (deg * Math.PI) / 180;
  const x2 = cx + r * Math.cos(-rad), y2 = cy + r * Math.sin(-rad);
  const arcR = 24;
  const ax = cx + arcR, ay = cy;
  const bx = cx + arcR * Math.cos(-rad), by = cy + arcR * Math.sin(-rad);
  const large = deg > 180 ? 1 : 0;
  return `<svg viewBox="0 0 140 110" class="angle-svg">
    <path d="M${ax} ${ay} A${arcR} ${arcR} 0 ${large} 0 ${bx} ${by}" fill="none" stroke="var(--sun)" stroke-width="4"/>
    <line x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>
    <line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="var(--brand)" stroke-width="4" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="4" fill="var(--ink)"/>
  </svg>`;
}

const kindOf = d => (d < 90 ? 'acute' : d === 90 ? 'right' : 'obtuse');
const HEB = { acute: 'זווית חדה', right: 'זווית ישרה', obtuse: 'זווית קהה' };

export default quizGame({
  id: 'big-angles', mode: 'big', skill: 'geometry',
  title: 'אלוף הזוויות', icon: '📐', color: '#4cc9f0',
  blurb: 'סווגו והעריכו זוויות',
  rounds: 8,
  makeQuestion(round) {
    const classify = round % 2 === 0;
    if (classify) {
      const deg = pick([30, 45, 60, 90, 120, 135, 150]);
      const k = kindOf(deg);
      return {
        promptHtml: 'איזה סוג זווית זו?',
        note: `<div class="angle-hero">${angleSVG(deg)}</div>`,
        options: shuffle(['acute', 'right', 'obtuse'].map(x => ({ html: HEB[x], correct: x === k }))),
        columns: 3,
      };
    }
    // estimate the degrees (nice round values)
    const deg = pick([30, 45, 60, 90, 120, 150]);
    const distractors = new Set();
    while (distractors.size < 3) {
      const d = deg + pick([-45, -30, -15, 15, 30, 45]);
      if (d >= 10 && d <= 170 && d !== deg) distractors.add(d);
    }
    return {
      promptHtml: 'בערך כמה מעלות הזווית?',
      note: `<div class="angle-hero">${angleSVG(deg)}</div>`,
      options: shuffle([{ html: `${deg}°`, correct: true },
        ...[...distractors].map(d => ({ html: `${d}°`, correct: false }))]),
      columns: 4,
    };
  },
});
