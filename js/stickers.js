// stickers.js — sticker collection definitions.
// A sticker unlocks when its `test(state)` returns true, where `state` is the
// rewards snapshot { stars, coins, level, streak, played:{gameId:count}, gamesPlayed }.
// Kept declarative so the rewards engine just evaluates them.

export const STICKERS = [
  { id: 'first-star',  emoji: '⭐', name: 'הכוכב הראשון',   hint: 'זכו בכוכב הראשון',        test: s => s.stars >= 1 },
  { id: 'ten-stars',   emoji: '🌟', name: 'אספן כוכבים',     hint: 'אספו 10 כוכבים',          test: s => s.stars >= 10 },
  { id: 'fifty-stars', emoji: '💫', name: 'שמיים מלאים',     hint: 'אספו 50 כוכבים',          test: s => s.stars >= 50 },
  { id: 'first-coin',  emoji: '🪙', name: 'מטבע ראשון',      hint: 'הרוויחו מטבע',            test: s => s.coins >= 1 },
  { id: 'rich',        emoji: '💰', name: 'אוצר המלכה',      hint: 'הרוויחו 200 מטבעות סה"כ',  test: s => (s.coinsEarned ?? s.coins) >= 200 },
  { id: 'level-3',     emoji: '🎖️', name: 'עולה בדרגה',      hint: 'הגיעו לרמה 3',            test: s => s.level >= 3 },
  { id: 'level-5',     emoji: '🏅', name: 'אלוף הממלכה',     hint: 'הגיעו לרמה 5',            test: s => s.level >= 5 },
  { id: 'streak-3',    emoji: '🔥', name: 'שלושה ימים',      hint: 'שחקו 3 ימים ברצף',        test: s => s.streak >= 3 },
  { id: 'streak-7',    emoji: '🔆', name: 'שבוע שלם',        hint: 'שחקו 7 ימים ברצף',        test: s => s.streak >= 7 },
  { id: 'explorer',    emoji: '🧭', name: 'חוקר',            hint: 'שחקו 3 משחקים שונים',      test: s => s.gamesPlayed >= 3 },
  { id: 'adventurer',  emoji: '🗺️', name: 'הרפתקן',         hint: 'שחקו 6 משחקים שונים',      test: s => s.gamesPlayed >= 6 },
  { id: 'master',      emoji: '👑', name: 'שליט הממלכה',     hint: 'שחקו 10 משחקים שונים',     test: s => s.gamesPlayed >= 10 },
  { id: 'perfect',     emoji: '💯', name: 'מושלם!',          hint: 'סיימו סבב ללא טעויות',     test: s => s.hadPerfect === true },
];

export function stickerById(id) {
  return STICKERS.find(s => s.id === id);
}
