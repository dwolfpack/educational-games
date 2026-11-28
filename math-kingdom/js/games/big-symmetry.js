// אמן הסימטריה — pick the mirror image that completes the symmetric figure.
import { quizGame, randInt, shuffle } from './_base.js';

const R = 4, C = 3, CELL = 24;

const keyset = cells => cells.map(([r, c]) => `${r},${c}`).sort().join('|');

function halfGrid(cells, { mirrorRight = false } = {}) {
  const W = C * CELL, H = R * CELL;
  const set = new Set(cells.map(([r, c]) => `${r},${c}`));
  let s = '';
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const on = set.has(`${r},${c}`);
    s += `<rect x="${c * CELL}" y="${r * CELL}" width="${CELL}" height="${CELL}"
      fill="${on ? 'var(--brand)' : 'transparent'}" stroke="var(--ink)" stroke-opacity=".2"/>`;
  }
  const mirror = mirrorRight
    ? `<line x1="${W}" y1="0" x2="${W}" y2="${H}" stroke="var(--coral)" stroke-width="3" stroke-dasharray="5 4"/>`
    : `<line x1="0" y1="0" x2="0" y2="${H}" stroke="var(--coral)" stroke-width="3" stroke-dasharray="5 4"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="sym-svg">${s}${mirror}</svg>`;
}

function randomLeft() {
  const cells = [];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++)
    if (Math.random() < 0.45) cells.push([r, c]);
  if (cells.length < 3) return randomLeft();
  return cells;
}

export default quizGame({
  id: 'big-symmetry', mode: 'big', skill: 'geometry',
  title: 'אמן הסימטריה', icon: '🦋', color: '#c77dff',
  blurb: 'השלימו את הצורה הסימטרית',
  rounds: 6,
  makeQuestion() {
    const left = randomLeft();
    // mirror across the shared middle line: left col c -> right index (C-1-c)
    const correct = left.map(([r, c]) => [r, C - 1 - c]);
    const correctKey = keyset(correct);

    const options = [{ cells: correct, correct: true }];
    const seen = new Set([correctKey]);
    let guard = 0;
    while (options.length < 4 && guard++ < 40) {
      const cand = randomLeft().map(([r, c]) => [r, c]);
      const k = keyset(cand);
      if (!seen.has(k)) { seen.add(k); options.push({ cells: cand, correct: false }); }
    }

    return {
      promptHtml: 'איזו חצי משלימה צורה <b>סימטרית</b>?',
      note: `<div class="sym-hero">${halfGrid(left, { mirrorRight: true })}<span class="sym-vs"></span></div>`,
      options: shuffle(options).map(o => ({ html: halfGrid(o.cells), correct: o.correct })),
      columns: 2,
    };
  },
});
