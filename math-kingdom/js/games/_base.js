// _base.js — shared helpers so each game module stays small and focused.
// Utilities + a quiz factory that turns a question generator into a full game.

import { audio } from '../audio.js';

export const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
export const pick = arr => arr[randInt(0, arr.length - 1)];

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

// Progress header (round counter + bar). Returns { root, update(i,total) }.
export function progressBar() {
  const root = el(`<div class="gm-progress"><div class="gm-bar"><i></i></div><span class="gm-count"></span></div>`);
  const fill = root.querySelector('i');
  const count = root.querySelector('.gm-count');
  return {
    root,
    update(i, total) {
      fill.style.width = `${(i / total) * 100}%`;
      count.textContent = `${Math.min(i + 1, total)} / ${total}`;
    },
  };
}

// quizGame — build a game definition from a per-round question generator.
// makeQuestion(round) => { promptHtml, note?, options:[{html, correct}], columns? }
export function quizGame(def) {
  const rounds = def.rounds || 8;
  let state = null;

  return {
    id: def.id, mode: def.mode, title: def.title, icon: def.icon,
    color: def.color, skill: def.skill, blurb: def.blurb, rounds,

    mount(container, ctx) {
      state = { i: 0, correct: 0, locked: false };
      const prog = progressBar();
      const stage = el(`<div class="quiz"></div>`);
      container.append(prog.root, stage);

      const choose = (btn, correct, opts) => {
        if (state.locked) return;
        state.locked = true;
        [...opts.children].forEach(c => (c.disabled = true));
        if (correct) {
          btn.classList.add('right');
          state.correct++;
          audio.correct();
        } else {
          btn.classList.add('wrong');
          audio.wrong();
          // reveal the right answer so a wrong guess is still a teaching moment
          [...opts.children].forEach(c => {
            if (c.dataset.correct === '1') c.classList.add('right');
          });
        }
        setTimeout(() => {
          state.i++;
          if (state.i >= rounds) ctx.onDone({ correct: state.correct, total: rounds });
          else render();
        }, correct ? 650 : 1150);
      };

      const render = () => {
        prog.update(state.i, rounds);
        const q = def.makeQuestion(state.i);
        state.locked = false;
        stage.innerHTML = '';
        stage.append(el(`<div class="q-prompt">${q.promptHtml}</div>`));
        if (q.note) stage.append(el(`<div class="q-note">${q.note}</div>`));
        const opts = el(`<div class="q-options${q.columns ? ' cols-' + q.columns : ''}"></div>`);
        shuffle(q.options).forEach(o => {
          const b = el(`<button class="q-opt">${o.html}</button>`);
          if (o.correct) b.dataset.correct = '1';
          b.onclick = () => choose(b, o.correct, opts);
          opts.append(b);
        });
        stage.append(opts);
      };

      render();
    },
    unmount() { state = null; },
  };
}
