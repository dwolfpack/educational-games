// app.js — main entry & screen orchestrator for ממלכת המספרים והצורות.
import { store } from './store.js';
import { profiles } from './profiles.js';
import { rewards, getState, recordSession, touchDay } from './rewards.js';
import { STICKERS } from './stickers.js';
import { applyTheme } from './themes.js';
import { renderShop } from './shop.js';
import { audio } from './audio.js';
import { gamesForMode, SKILLS } from './games/index.js';

const app = document.getElementById('app');
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

let currentMode = 'little';
let activeGame = null;

// ---------- Profile select ----------
function screenProfiles() {
  activeGame = null;
  const roster = profiles.list();
  const cards = roster.map(name =>
    `<button class="profile-card" data-name="${name}"><span class="pc-emoji">🙂</span><span class="pc-name">${name}</span></button>`
  ).join('');
  app.innerHTML = `
    <div class="screen center">
      ${floaters()}
      <div class="crown">👑</div>
      <h1 class="title-xl">מַמְלֶכֶת הַמִּסְפָּרִים וְהַצּוּרוֹת</h1>
      <p class="subtitle">מי משחק היום?</p>
      <div class="profile-grid">
        ${cards}
        <button class="profile-card add" id="addP"><span class="pc-emoji">➕</span><span class="pc-name">שחקן חדש</span></button>
      </div>
    </div>`;
  app.querySelectorAll('.profile-card[data-name]').forEach(b =>
    b.onclick = () => { audio.tap(); enter(b.dataset.name); });
  app.querySelector('#addP').onclick = () => screenNewProfile();
}

function screenNewProfile() {
  app.innerHTML = `
    <div class="screen center">
      ${floaters()}
      <div class="crown">✨</div>
      <h1 class="title-lg">איך קוראים לך?</h1>
      <input id="nameInput" class="name-input" maxlength="16" placeholder="השם שלי" autofocus />
      <div class="row-btns">
        <button class="btn ghost" id="back">חזרה</button>
        <button class="btn primary" id="go">קדימה!</button>
      </div>
    </div>`;
  const input = app.querySelector('#nameInput');
  input.focus();
  const submit = () => {
    const name = profiles.add(input.value);
    if (!name) { input.classList.add('shake'); setTimeout(() => input.classList.remove('shake'), 400); return; }
    audio.tap(); enter(name);
  };
  app.querySelector('#go').onclick = submit;
  input.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
  app.querySelector('#back').onclick = () => screenProfiles();
}

function enter(name) {
  profiles.setActive(name);
  applyTheme(profiles.getTheme());
  currentMode = store.get('mode', 'little');
  touchDay();
  screenHome();
}

// ---------- Home ----------
function hud() {
  const s = getState();
  const pct = (s.xpIntoLevel / s.xpPerLevel) * 100;
  return `
    <header class="hud">
      <button class="hud-profile" id="switchP">
        <span class="hud-avatar">${profiles.getAvatar()}</span>
        <span class="hud-name">${profiles.getActive()}</span>
      </button>
      <button class="sound-btn" id="soundBtn" aria-label="צליל" aria-pressed="${!audio.isMuted()}">${audio.isMuted() ? '🔇' : '🔊'}</button>
      <div class="hud-stats">
        <span class="chip">⭐ ${s.stars}</span>
        <span class="chip">🪙 ${s.coins}</span>
        <span class="chip">🔥 ${s.streak}</span>
      </div>
      <div class="hud-level" title="רמה ${s.level}">
        <span class="lvl-badge">רמה ${s.level}</span>
        <div class="lvl-bar"><i style="width:${pct}%"></i></div>
      </div>
    </header>`;
}

function screenHome() {
  activeGame = null;
  const games = gamesForMode(currentMode);
  const cards = games.map(g => {
    const played = getState().played[g.id] || 0;
    return `<button class="game-card" data-id="${g.id}" style="--gc:${g.color}">
      <span class="gc-icon">${g.icon}</span>
      <span class="gc-title">${g.title}</span>
      <span class="gc-blurb">${g.blurb}</span>
      <span class="gc-badge">${SKILLS[g.skill] || ''}</span>
      ${played ? `<span class="gc-plays">שיחקת ${played}×</span>` : ''}
    </button>`;
  }).join('');

  app.innerHTML = `
    <div class="screen home">
      ${floaters()}
      ${hud()}
      <div class="mode-switch" role="tablist">
        <button class="ms-btn ${currentMode === 'little' ? 'on' : ''}" data-mode="little">🌱 הַקְּטַנִּים</button>
        <button class="ms-btn ${currentMode === 'big' ? 'on' : ''}" data-mode="big">🚀 הַגְּדוֹלִים</button>
      </div>
      <div class="game-grid">${cards}</div>
      <nav class="home-nav">
        <button class="nav-btn" id="stickersBtn">📖 מדבקות</button>
        <button class="nav-btn" id="shopBtn">🛍️ החנות</button>
      </nav>
    </div>`;

  bindHud();
  app.querySelectorAll('.ms-btn').forEach(b => b.onclick = () => {
    currentMode = b.dataset.mode; store.set('mode', currentMode); audio.tap(); screenHome();
  });
  app.querySelectorAll('.game-card').forEach(b => b.onclick = () => { audio.tap(); screenGame(b.dataset.id); });
  app.querySelector('#stickersBtn').onclick = () => { audio.tap(); screenStickers(); };
  app.querySelector('#shopBtn').onclick = () => { audio.tap(); screenShop(); };
}

function bindHud() {
  const sp = app.querySelector('#switchP');
  if (sp) sp.onclick = () => { audio.tap(); screenProfiles(); };
  const sb = app.querySelector('#soundBtn');
  if (sb) sb.onclick = () => {
    const muted = !audio.isMuted();
    audio.setMuted(muted);
    store.setGlobal('muted', muted);
    if (!muted) audio.tap();
    sb.textContent = muted ? '🔇' : '🔊';
    sb.setAttribute('aria-pressed', String(!muted));
  };
}

// ---------- Game ----------
function screenGame(id) {
  const g = gamesForMode('little').concat(gamesForMode('big')).find(x => x.id === id);
  if (!g) return screenHome();
  activeGame = g;

  app.innerHTML = `
    <div class="screen game-screen">
      <header class="game-header" style="--gc:${g.color}">
        <button class="icon-btn" id="back">✕</button>
        <span class="gh-title">${g.icon} ${g.title}</span>
        <span></span>
      </header>
      <main class="game-body" id="gameBody"></main>
    </div>`;

  const body = app.querySelector('#gameBody');
  app.querySelector('#back').onclick = () => { audio.tap(); teardown(g); screenHome(); };

  const ctx = {
    profile: profiles.getActive(),
    audio,
    onDone(summary) {
      const result = recordSession(g.id, summary);
      teardown(g);
      showResults(g, result);
    },
  };
  g.mount(body, ctx);
}

function teardown(g) { try { g.unmount && g.unmount(); } catch { /* ignore */ } }

function showResults(g, r) {
  const acc = r.total ? Math.round((r.correct / r.total) * 100) : 0;
  const starEls = Array.from({ length: 3 }, (_, i) =>
    `<span class="rs-star ${i < r.stars ? 'lit' : ''}" style="animation-delay:${i * 0.15}s">⭐</span>`).join('');

  const overlay = el(`
    <div class="overlay results">
      <div class="results-card" style="--gc:${g.color}">
        <div class="rs-stars">${starEls}</div>
        <h2>${acc >= 90 ? 'מְצֻיָּן!' : acc >= 60 ? 'כָּל הַכָּבוֹד!' : 'יָפֶה מְאוֹד!'}</h2>
        <p class="rs-score">ענית נכון על <b>${r.correct}</b> מתוך <b>${r.total}</b></p>
        <p class="rs-coins">+${r.coins} 🪙</p>
        <div class="rs-extra"></div>
        <div class="row-btns">
          <button class="btn ghost" id="rHome">לַמַּפָּה</button>
          <button class="btn primary" id="rAgain">עוֹד פַּעַם</button>
        </div>
      </div>
    </div>`);
  app.appendChild(overlay);

  const extra = overlay.querySelector('.rs-extra');
  if (r.leveledUp) {
    extra.appendChild(el(`<div class="rs-levelup">🎉 עלית לרמה ${r.newLevel}!</div>`));
    audio.fanfare(); confetti();
  }
  r.newStickers.forEach(s =>
    extra.appendChild(el(`<div class="rs-sticker">מדבקה חדשה! <span>${s.emoji}</span> ${s.name}</div>`)));
  if (r.newStickers.length && !r.leveledUp) { audio.fanfare(); confetti(); }
  else if (r.stars === 3 && !r.leveledUp) confetti();

  overlay.querySelector('#rHome').onclick = () => { audio.tap(); overlay.remove(); screenHome(); };
  overlay.querySelector('#rAgain').onclick = () => { audio.tap(); overlay.remove(); screenGame(g.id); };
}

// ---------- Sticker book ----------
function screenStickers() {
  const unlocked = new Set(getState().unlocked);
  const cells = STICKERS.map(s => {
    const have = unlocked.has(s.id);
    return `<div class="sticker ${have ? 'have' : 'locked'}" title="${s.hint}">
      <span class="st-emoji">${have ? s.emoji : '❔'}</span>
      <span class="st-name">${have ? s.name : '???'}</span>
      <span class="st-hint">${s.hint}</span>
    </div>`;
  }).join('');
  app.innerHTML = `
    <div class="screen sub-screen">
      <header class="sub-header"><button class="icon-btn" id="back">✕</button><h2>📖 ספר המדבקות</h2><span></span></header>
      <p class="sub-note">${unlocked.size} מתוך ${STICKERS.length} מדבקות נאספו</p>
      <div class="sticker-grid">${cells}</div>
    </div>`;
  app.querySelector('#back').onclick = () => { audio.tap(); screenHome(); };
}

// ---------- Shop ----------
function screenShop() {
  app.innerHTML = `
    <div class="screen sub-screen">
      <header class="sub-header"><button class="icon-btn" id="back">✕</button><h2>🛍️ החנות</h2><span></span></header>
      <div id="shopHost"></div>
    </div>`;
  app.querySelector('#back').onclick = () => { audio.tap(); screenHome(); };
  renderShop(app.querySelector('#shopHost'), () => {});
}

// ---------- Decorations ----------
function floaters() {
  const shapes = ['🔺', '⬛', '⭐', '🔵', '🟣', '🔷', '➕', '✖️'];
  return `<div class="floaters" aria-hidden="true">${
    shapes.map((s, i) => `<span style="--i:${i}">${s}</span>`).join('')}</div>`;
}

function confetti() {
  const layer = el(`<div class="confetti" aria-hidden="true"></div>`);
  const bits = ['⭐', '🎉', '✨', '🟣', '🔵', '🟡', '🔺'];
  for (let i = 0; i < 26; i++) {
    const b = el(`<span>${bits[i % bits.length]}</span>`);
    b.style.left = `${Math.random() * 100}%`;
    b.style.animationDelay = `${Math.random() * 0.4}s`;
    b.style.animationDuration = `${1.4 + Math.random() * 1.2}s`;
    layer.appendChild(b);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 3000);
}

// Keep the HUD numbers live if a reward changes while home is showing.
rewards.onChange(() => {
  const header = app.querySelector('.hud');
  if (header && !activeGame) { header.outerHTML = hud(); bindHud(); }
});

// Restore the saved sound preference (shared across profiles on this device).
audio.setMuted(store.getGlobal('muted', false));

// Respect reduced-motion for audio-less, calmer play is handled in CSS.
screenProfiles();
