// שטח והיקף — area and perimeter of a rectangle drawn on a grid.
import { quizGame, randInt, shuffle } from './_base.js';

function gridRect(w, h) {
  const cell = 26, pad = 6;
  const W = w * cell + pad * 2, H = h * cell + pad * 2;
  let lines = '';
  for (let x = 0; x <= w; x++)
    lines += `<line x1="${pad + x * cell}" y1="${pad}" x2="${pad + x * cell}" y2="${pad + h * cell}" stroke="var(--ink)" stroke-opacity=".2"/>`;
  for (let y = 0; y <= h; y++)
    lines += `<line x1="${pad}" y1="${pad + y * cell}" x2="${pad + w * cell}" y2="${pad + y * cell}" stroke="var(--ink)" stroke-opacity=".2"/>`;
  const fill = `<rect x="${pad}" y="${pad}" width="${w * cell}" height="${h * cell}" fill="var(--mint)" fill-opacity=".35" stroke="var(--brand)" stroke-width="3"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="grid-svg" style="max-width:${Math.min(W, 260)}px">${fill}${lines}</svg>`;
}

export default quizGame({
  id: 'big-areaperim', mode: 'big', skill: 'geometry',
  title: 'שטח והיקף', icon: '📐', color: '#2ec4b6',
  blurb: 'חשבו שטח והיקף על שבכה',
  rounds: 8,
  makeQuestion(round) {
    const w = randInt(2, 8), h = randInt(2, 6);
    const askArea = Math.random() < 0.5;
    const area = w * h, perim = 2 * (w + h);
    const answer = askArea ? area : perim;
    const other = askArea ? perim : area;
    const distractors = new Set([other]);
    while (distractors.size < 3) {
      const d = answer + randInt(-5, 5);
      if (d > 0 && d !== answer) distractors.add(d);
    }
    return {
      promptHtml: askArea
        ? `מה ה<b>שטח</b> של המלבן?`
        : `מה ה<b>היקף</b> של המלבן?`,
      note: `<div class="grid-hero">${gridRect(w, h)}</div>` +
        `<div class="dims">רוחב ${w} · גובה ${h}</div>`,
      options: shuffle([{ html: String(answer), correct: true },
        ...[...distractors].slice(0, 3).map(d => ({ html: String(d), correct: false }))]),
      columns: 4,
    };
  },
});
