// index.js — the game registry. Import each game and expose them grouped by mode.
import littleCount from './little-count.js';
import littleAddsub from './little-addsub.js';
import littleHalves from './little-halves.js';
import littleShapes from './little-shapes.js';
import littlePattern from './little-pattern.js';
import littleCompare from './little-compare.js';
import littleClock from './little-clock.js';
import littleMoney from './little-money.js';

import bigSpeedgrid from './big-speedgrid.js';
import bigOrderops from './big-orderops.js';
import bigFractions from './big-fractions.js';
import bigDecimalline from './big-decimalline.js';
import bigAreaperim from './big-areaperim.js';
import bigAngles from './big-angles.js';
import bigSymmetry from './big-symmetry.js';
import bigSequence from './big-sequence.js';
import bigPercent from './big-percent.js';
import bigMissing from './big-missing.js';

export const GAMES = [
  littleCount, littleAddsub, littleHalves, littleShapes, littlePattern, littleCompare,
  littleClock, littleMoney,
  bigSpeedgrid, bigOrderops, bigFractions, bigDecimalline, bigAreaperim, bigAngles,
  bigSymmetry, bigSequence, bigPercent, bigMissing,
];

export function gamesForMode(mode) {
  return GAMES.filter(g => g.mode === mode);
}
export function gameById(id) {
  return GAMES.find(g => g.id === id);
}

// Skill-area labels for grouping/badges on the home screen.
export const SKILLS = {
  core: 'חשבון',
  fractions: 'שברים',
  geometry: 'גיאומטריה',
  logic: 'חשיבה',
};
