// shop.js — spend coins on cosmetics only (never on gameplay). Avatars and
// palette themes. Ownership is per profile.

import { store } from './store.js';
import { spendCoins, getState } from './rewards.js';
import { profiles } from './profiles.js';
import { THEMES, applyTheme } from './themes.js';
import { audio } from './audio.js';

const AVATARS = [
  { emoji: '🦊', cost: 0 }, { emoji: '🐼', cost: 0 }, { emoji: '🐸', cost: 0 },
  { emoji: '🦄', cost: 25 }, { emoji: '🐲', cost: 25 }, { emoji: '🦉', cost: 25 },
  { emoji: '🐙', cost: 30 }, { emoji: '🦁', cost: 30 }, { emoji: '🐧', cost: 30 },
  { emoji: '👑', cost: 50 }, { emoji: '🤖', cost: 50 }, { emoji: '🐉', cost: 60 },
];

function owned(kind) {
  return store.get(`owned:${kind}`, []);
}
function markOwned(kind, id) {
  const list = owned(kind);
  if (!list.includes(id)) { list.push(id); store.set(`owned:${kind}`, list); }
}
function isOwned(kind, id, cost) {
  return cost === 0 || owned(kind).includes(id);
}

function buy(kind, id, cost, onChange) {
  if (isOwned(kind, id, cost)) return true;
  if (!spendCoins(cost)) { return false; }
  markOwned(kind, id);
  audio.coin();
  onChange && onChange();
  return true;
}

export function renderShop(container, onChange) {
  const refresh = () => renderShop(container, onChange);
  const coins = getState().coins;
  const curAvatar = profiles.getAvatar();
  const curTheme = profiles.getTheme();

  container.innerHTML = `
    <div class="shop">
      <div class="shop-bal">יש לך <b>${coins}</b> 🪙</div>

      <h3 class="shop-h">דמויות</h3>
      <div class="shop-grid" id="avatars"></div>

      <h3 class="shop-h">ערכות צבע</h3>
      <div class="shop-grid theme-grid" id="themes"></div>
    </div>`;

  const aWrap = container.querySelector('#avatars');
  AVATARS.forEach(a => {
    const have = isOwned('avatar', a.emoji, a.cost);
    const active = curAvatar === a.emoji;
    const el = document.createElement('button');
    el.className = `shop-item${active ? ' active' : ''}`;
    el.innerHTML = `<span class="shop-emoji">${a.emoji}</span>` +
      (active ? '<span class="tag">בשימוש</span>'
        : have ? '<span class="tag ghost">בחר</span>'
        : `<span class="price">${a.cost} 🪙</span>`);
    el.onclick = () => {
      if (active) return;
      if (have || buy('avatar', a.emoji, a.cost, onChange)) {
        profiles.setAvatar(a.emoji);
        onChange && onChange();
        refresh();
      } else {
        el.classList.add('shake');
        setTimeout(() => el.classList.remove('shake'), 400);
      }
    };
    aWrap.appendChild(el);
  });

  const tWrap = container.querySelector('#themes');
  Object.entries(THEMES).forEach(([id, t]) => {
    const have = isOwned('theme', id, t.cost);
    const active = curTheme === id;
    const el = document.createElement('button');
    el.className = `shop-item theme-item${active ? ' active' : ''}`;
    el.innerHTML =
      `<span class="theme-swatch">${t.swatch.map(c => `<i style="background:${c}"></i>`).join('')}</span>` +
      `<span class="theme-name">${t.name}</span>` +
      (active ? '<span class="tag">בשימוש</span>'
        : have ? '<span class="tag ghost">בחר</span>'
        : `<span class="price">${t.cost} 🪙</span>`);
    el.onclick = () => {
      if (active) return;
      if (have || buy('theme', id, t.cost, onChange)) {
        profiles.setTheme(id);
        applyTheme(id);
        onChange && onChange();
        refresh();
      } else {
        el.classList.add('shake');
        setTimeout(() => el.classList.remove('shake'), 400);
      }
    };
    tWrap.appendChild(el);
  });
}
