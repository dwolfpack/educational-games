// rewards.js — the single source of truth for a profile's progress.
// Games never touch this directly; they report a finished session and we turn
// that into stars, coins, XP/levels, streaks, and sticker unlocks.

import { store } from './store.js';
import { STICKERS } from './stickers.js';

const XP_PER_STAR = 10;
const XP_PER_LEVEL = 100;
const COINS_PER_CORRECT = 2;
const FINISH_BONUS = 5;

const listeners = new Set();
function notify() { listeners.forEach(fn => fn(getState())); }

export const rewards = {
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}
function isYesterday(dateStr) {
  const y = new Date();
  y.setDate(y.getDate() - 1);
  return dateStr === `${y.getFullYear()}-${y.getMonth() + 1}-${y.getDate()}`;
}

export function levelFromXp(xp) {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}
export function xpIntoLevel(xp) {
  return xp % XP_PER_LEVEL;
}
export function starsForAccuracy(correct, total) {
  if (total <= 0) return 1;
  const acc = correct / total;
  if (acc >= 0.9) return 3;
  if (acc >= 0.6) return 2;
  return 1;
}

export function getState() {
  const xp = store.get('xp', 0);
  return {
    stars: store.get('stars', 0),
    coins: store.get('coins', 0),
    coinsEarned: store.get('coinsEarned', 0),
    xp,
    level: levelFromXp(xp),
    xpIntoLevel: xpIntoLevel(xp),
    xpPerLevel: XP_PER_LEVEL,
    streak: store.get('streak', 0),
    played: store.get('played', {}),
    gamesPlayed: Object.keys(store.get('played', {})).length,
    hadPerfect: store.get('hadPerfect', false),
    unlocked: store.get('unlocked', []),
  };
}

// Call once per app open (or session start) to keep the daily streak honest.
export function touchDay() {
  const last = store.get('lastPlayDate', null);
  const today = todayKey();
  if (last === today) return;
  let streak = store.get('streak', 0);
  streak = isYesterday(last) ? streak + 1 : 1;
  store.set('streak', streak);
  store.set('lastPlayDate', today);
  reevaluateStickers();
  notify();
}

function reevaluateStickers() {
  const state = getState();
  const unlocked = new Set(store.get('unlocked', []));
  const fresh = [];
  for (const s of STICKERS) {
    if (!unlocked.has(s.id) && s.test(state)) {
      unlocked.add(s.id);
      fresh.push(s);
    }
  }
  if (fresh.length) store.set('unlocked', [...unlocked]);
  return fresh;
}

// Games call this when a round-session ends.
// Returns a summary the UI uses for the results screen + celebrations.
export function recordSession(gameId, { correct, total }) {
  const before = getState();

  const stars = starsForAccuracy(correct, total);
  const coins = correct * COINS_PER_CORRECT + FINISH_BONUS;

  store.set('stars', before.stars + stars);
  store.set('coins', before.coins + coins);
  store.set('coinsEarned', before.coinsEarned + coins);
  store.set('xp', before.xp + stars * XP_PER_STAR);

  const played = { ...before.played, [gameId]: (before.played[gameId] || 0) + 1 };
  store.set('played', played);

  if (total > 0 && correct === total) store.set('hadPerfect', true);

  const newStickers = reevaluateStickers();
  const after = getState();
  const leveledUp = after.level > before.level;

  notify();

  return {
    stars,
    coins,
    correct,
    total,
    leveledUp,
    newLevel: after.level,
    newStickers,
  };
}

// Shop uses these to move coins.
export function spendCoins(amount) {
  const coins = store.get('coins', 0);
  if (coins < amount) return false;
  store.set('coins', coins - amount);
  notify();
  return true;
}
