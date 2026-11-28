// ציד צורות — recognise shapes and count their sides.
import { quizGame, shuffle, pick, randInt } from './_base.js';

const SHAPES = {
  triangle:  { name: 'מְשֻׁלָּשׁ', sides: 3, poly: '50,8 92,88 8,88' },
  square:    { name: 'רִבּוּעַ',   sides: 4, poly: '15,15 85,15 85,85 15,85' },
  rectangle: { name: 'מַלְבֵּן',   sides: 4, poly: '8,25 92,25 92,75 8,75' },
  pentagon:  { name: 'מְחֻמָּשׁ',  sides: 5, poly: '50,6 92,38 76,90 24,90 8,38' },
  hexagon:   { name: 'מְשֻׁשֶּׁה',  sides: 6, poly: '25,8 75,8 95,50 75,92 25,92 5,50' },
};
const CIRCLE = { name: 'עִגּוּל', sides: 0 };

function shapeSVG(key) {
  if (key === 'circle')
    return `<svg viewBox="0 0 100 100" class="shp"><circle cx="50" cy="50" r="42" fill="var(--sky)" stroke="var(--ink)" stroke-width="3"/></svg>`;
  return `<svg viewBox="0 0 100 100" class="shp"><polygon points="${SHAPES[key].poly}" fill="var(--sky)" stroke="var(--ink)" stroke-width="3"/></svg>`;
}

const KEYS = ['circle', 'triangle', 'square', 'rectangle', 'pentagon', 'hexagon'];
const nameOf = k => (k === 'circle' ? CIRCLE.name : SHAPES[k].name);

export default quizGame({
  id: 'little-shapes', mode: 'little', skill: 'geometry',
  title: 'ציד צורות', icon: '🔷', color: '#4cc9f0',
  blurb: 'הכירו צורות וספרו צלעות',
  rounds: 8,
  makeQuestion(round) {
    const askSides = round >= 3 && Math.random() < 0.5;
    if (!askSides) {
      // "find the <shape>" among four
      const target = pick(KEYS);
      const others = shuffle(KEYS.filter(k => k !== target)).slice(0, 3);
      const options = shuffle([target, ...others]).map(k => ({
        html: shapeSVG(k), correct: k === target,
      }));
      return { promptHtml: `מצאו את ה<b>${nameOf(target)}</b>`, options, columns: 2 };
    }
    // "how many sides does <shape> have?"
    const target = pick(['triangle', 'square', 'rectangle', 'pentagon', 'hexagon']);
    const sides = SHAPES[target].sides;
    const distractors = new Set();
    while (distractors.size < 3) {
      const d = sides + randInt(-2, 2);
      if (d >= 3 && d !== sides) distractors.add(d);
    }
    return {
      promptHtml: `כמה צלעות יש ל<b>${nameOf(target)}</b>?`,
      note: `<div class="shape-hero">${shapeSVG(target)}</div>`,
      options: [{ html: String(sides), correct: true },
        ...[...distractors].map(d => ({ html: String(d), correct: false }))],
      columns: 4,
    };
  },
});
