// רשת המהירות — timed multi-digit arithmetic. Beat the clock each round.
import { el, progressBar, shuffle, randInt, pick } from './_base.js';
import { audio } from '../audio.js';

const ROUNDS = 10;
const TIME_MS = 9000;

function makeProblem(round) {
  const op = pick(['+', '−', '×', '÷']);
  let a, b, answer, text;
  if (op === '+') { a = randInt(12, 99); b = randInt(12, 99); answer = a + b; text = `${a} + ${b}`; }
  else if (op === '−') { a = randInt(30, 99); b = randInt(10, a); answer = a - b; text = `${a} − ${b}`; }
  else if (op === '×') { a = randInt(3, round < 5 ? 9 : 12); b = randInt(3, 9); answer = a * b; text = `${a} × ${b}`; }
  else { b = randInt(2, 9); answer = randInt(2, 9); a = b * answer; text = `${a} ÷ ${b}`; }
  const distractors = new Set();
  while (distractors.size < 3) {
    const d = answer + randInt(-9, 9);
    if (d >= 0 && d !== answer) distractors.add(d);
  }
  return {
    text,
    options: shuffle([{ v: answer, correct: true },
      ...[...distractors].map(d => ({ v: d, correct: false }))]),
  };
}

export default {
  id: 'big-speedgrid', mode: 'big', skill: 'core',
  title: 'רשת המהירות', icon: '⚡', color: '#ffd23f',
  blurb: 'פתרו מהר לפני שהזמן אוזל',

  mount(container, ctx) {
    const state = { i: 0, correct: 0, locked: false, raf: 0, start: 0 };
    const prog = progressBar();
    const timer = el(`<div class="speed-timer"><i></i></div>`);
    const stage = el(`<div class="quiz"></div>`);
    container.append(prog.root, timer, stage);
    const bar = timer.querySelector('i');

    const stopClock = () => cancelAnimationFrame(state.raf);

    const tick = () => {
      const left = Math.max(0, TIME_MS - (performance.now() - state.start));
      bar.style.width = `${(left / TIME_MS) * 100}%`;
      bar.style.background = left < TIME_MS * 0.3 ? 'var(--coral)' : 'var(--mint)';
      if (left <= 0) { resolve(null, null); return; }
      state.raf = requestAnimationFrame(tick);
    };

    const resolve = (btn, correct) => {
      if (state.locked) return;
      state.locked = true;
      stopClock();
      const opts = stage.querySelector('.q-options');
      [...opts.children].forEach(c => (c.disabled = true));
      if (correct) { btn.classList.add('right'); state.correct++; audio.correct(); }
      else {
        if (btn) btn.classList.add('wrong');
        audio.wrong();
        [...opts.children].forEach(c => { if (c.dataset.correct === '1') c.classList.add('right'); });
      }
      setTimeout(() => {
        state.i++;
        if (state.i >= ROUNDS) ctx.onDone({ correct: state.correct, total: ROUNDS });
        else render();
      }, correct ? 500 : 1000);
    };

    const render = () => {
      prog.update(state.i, ROUNDS);
      state.locked = false;
      const p = makeProblem(state.i);
      stage.innerHTML = '';
      stage.append(el(`<div class="q-prompt"><span class="expr">${p.text}</span></div>`));
      const opts = el(`<div class="q-options cols-4"></div>`);
      p.options.forEach(o => {
        const b = el(`<button class="q-opt">${o.v}</button>`);
        if (o.correct) b.dataset.correct = '1';
        b.onclick = () => resolve(b, o.correct);
        opts.append(b);
      });
      stage.append(opts);
      state.start = performance.now();
      state.raf = requestAnimationFrame(tick);
    };

    this._stop = stopClock;
    render();
  },
  unmount() { this._stop && this._stop(); },
};
