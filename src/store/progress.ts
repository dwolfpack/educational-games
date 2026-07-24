// src/store/progress.ts
import type { AgeTier } from '../data/tiers';
import type { GameMode } from '../engine/session';

export interface ProgressEntry {
  bestAccuracy: number;
  bestAvgDistanceKm: number;
  bestScore: number;
  timesPlayed: number;
}

function key(tier: AgeTier, mode: GameMode): string {
  return `geo-game-il:progress:${tier}:${mode}`;
}

export function loadProgress(tier: AgeTier, mode: GameMode): ProgressEntry | null {
  const raw = localStorage.getItem(key(tier, mode));
  return raw ? (JSON.parse(raw) as ProgressEntry) : null;
}

export function saveRoundResult(
  tier: AgeTier,
  mode: GameMode,
  summary: { accuracy: number; avgDistanceKm: number; score: number }
): ProgressEntry {
  const existing = loadProgress(tier, mode);
  const entry: ProgressEntry = {
    bestAccuracy: existing ? Math.max(existing.bestAccuracy, summary.accuracy) : summary.accuracy,
    bestAvgDistanceKm: existing
      ? Math.min(existing.bestAvgDistanceKm, summary.avgDistanceKm)
      : summary.avgDistanceKm,
    bestScore: existing && typeof existing.bestScore === 'number'
      ? Math.max(existing.bestScore, summary.score)
      : summary.score,
    timesPlayed: existing ? existing.timesPlayed + 1 : 1,
  };
  localStorage.setItem(key(tier, mode), JSON.stringify(entry));
  return entry;
}
