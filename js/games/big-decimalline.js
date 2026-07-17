// קו העשרוני — place a decimal on the number line by tapping.
import { el, progressBar, randInt, pick } from './_base.js';
import { audio } from '../audio.js';

const ROUNDS = 6;

function makeTarget(round) {
  // Early rounds: 0–1 in tenths. Later: 0–10 with a half.
  if (round < 3) {
    const t = pick([0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.9]);
    return { min: 0, max: 1, target: t, tol: 0.06, step: 0.1, label: v => v.toFixed(1) };
  }
  const whole = randInt(1, 9);
  const t = whole + pick([0, 0.5]);
  return { min: 0, max: 10, target: t, tol: 0.4, step: 1, label: v => (v % 1 ? v.toFixed(1) : String(v)) };
}

export default {
  id: 'big-decimalline', mode: 'big', skill: 'fractions',
  title: 'קו העשרוני', icon: '📏', color: '#4cc9f0',
  blurb: 'הציבו עשרוני על קו המספרים',

  mount(container, ctx) {
    const state = { i: 0, correct: 0, locked: false };
    const prog = progressBar();
    const stage = el(`<div class="quiz decimal-quiz"></div>`);
    container.append(prog.root, stage);

    const render = () => {
      prog.update(state.i, ROUNDS);
      state.locked = false;
      const q = makeTarget(state.i);
      const ticks = [];
      for (let v = q.min; v <= q.max + 1e-9; v += q.step) {
        const pct = ((v - q.min) / (q.max - q.min)) * 100;
        ticks.push(`<span class="nl-tick" style="left:${pct}%"><i></i><b>${q.label(v)}</b></span>`);
      }
      stage.innerHTML = `
        <div class="q-prompt">איפה על הקו נמצא <b class="target">${q.label(q.target)}</b>?</div>
        <div class="q-note">הקישו על המקום הנכון בקו</div>
        <div class="numberline" id="nl">
          <div class="nl-track"></div>
          ${ticks.join('')}
          <div class="nl-guess" hidden></div>
          <div class="nl-answer" hidden></div>
        </div>`;

      const nl = stage.querySelector('#nl');
      const guess = nl.querySelector('.nl-guess');
      const ansMark = nl.querySelector('.nl-answer');

      nl.addEventListener('click', ev => {
        if (state.locked) return;
        state.locked = true;
        const rect = nl.getBoundingClientRect();
        const frac = Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width));
        const value = q.min + frac * (q.max - q.min);
        const correct = Math.abs(value - q.target) <= q.tol;

        guess.style.left = `${frac * 100}%`;
        guess.hidden = false;
        const tPct = ((q.target - q.min) / (q.max - q.min)) * 100;
        ansMark.style.left = `${tPct}%`;
        ansMark.hidden = false;
        guess.classList.add(correct ? 'ok' : 'no');

        if (correct) { state.correct++; audio.correct(); }
        else audio.wrong();

        setTimeout(() => {
          state.i++;
          if (state.i >= ROUNDS) ctx.onDone({ correct: state.correct, total: ROUNDS });
          else render();
        }, correct ? 850 : 1300);
      });
    };

    render();
  },
  unmount() {},
};
