// tests/progress.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { loadProgress, saveRoundResult } from '../src/store/progress';

// Minimal localStorage polyfill for the Node test environment.
class MemoryStorage {
  private store = new Map<string, string>();
  getItem(key: string) {
    return this.store.has(key) ? this.store.get(key)! : null;
  }
  setItem(key: string, value: string) {
    this.store.set(key, value);
  }
}
(globalThis as any).localStorage = new MemoryStorage();

describe('progress store', () => {
  beforeEach(() => {
    (globalThis as any).localStorage = new MemoryStorage();
  });

  it('returns null when no progress exists yet', () => {
    expect(loadProgress(6, 'quick')).toBeNull();
  });

  it('saves and loads a round result', () => {
    saveRoundResult(6, 'quick', { accuracy: 0.75, avgDistanceKm: 10, score: 320 });
    const progress = loadProgress(6, 'quick');
    expect(progress).toEqual({ bestAccuracy: 0.75, bestAvgDistanceKm: 10, bestScore: 320, timesPlayed: 1 });
  });

  it('keeps the best accuracy, lowest avg distance, and highest score across rounds, and increments timesPlayed', () => {
    saveRoundResult(6, 'quick', { accuracy: 0.5, avgDistanceKm: 20, score: 200 });
    saveRoundResult(6, 'quick', { accuracy: 0.9, avgDistanceKm: 8, score: 500 });
    saveRoundResult(6, 'quick', { accuracy: 0.6, avgDistanceKm: 15, score: 300 });
    const progress = loadProgress(6, 'quick');
    expect(progress).toEqual({ bestAccuracy: 0.9, bestAvgDistanceKm: 8, bestScore: 500, timesPlayed: 3 });
  });

  it('keeps tiers and modes independent', () => {
    saveRoundResult(6, 'quick', { accuracy: 0.8, avgDistanceKm: 5, score: 400 });
    saveRoundResult(10, 'quick', { accuracy: 0.4, avgDistanceKm: 30, score: 100 });
    expect(loadProgress(6, 'quick')!.bestAccuracy).toBe(0.8);
    expect(loadProgress(10, 'quick')!.bestAccuracy).toBe(0.4);
    expect(loadProgress(6, 'full')).toBeNull();
  });

  it('treats a legacy entry missing bestScore as no baseline, instead of producing NaN', () => {
    localStorage.setItem(
      'geo-game-il:progress:6:quick',
      JSON.stringify({ bestAccuracy: 0.125, bestAvgDistanceKm: 89.87, timesPlayed: 3 })
    );
    const progress = saveRoundResult(6, 'quick', { accuracy: 0.7, avgDistanceKm: 12, score: 280 });
    expect(progress.bestScore).toBe(280);
    expect(Number.isNaN(progress.bestScore)).toBe(false);
    expect(loadProgress(6, 'quick')!.bestScore).toBe(280);
  });
});
