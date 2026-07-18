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
    saveRoundResult(6, 'quick', { accuracy: 0.75, avgDistanceKm: 10 });
    const progress = loadProgress(6, 'quick');
    expect(progress).toEqual({ bestAccuracy: 0.75, bestAvgDistanceKm: 10, timesPlayed: 1 });
  });

  it('keeps the best accuracy and lowest avg distance across rounds, and increments timesPlayed', () => {
    saveRoundResult(6, 'quick', { accuracy: 0.5, avgDistanceKm: 20 });
    saveRoundResult(6, 'quick', { accuracy: 0.9, avgDistanceKm: 8 });
    saveRoundResult(6, 'quick', { accuracy: 0.6, avgDistanceKm: 15 });
    const progress = loadProgress(6, 'quick');
    expect(progress).toEqual({ bestAccuracy: 0.9, bestAvgDistanceKm: 8, timesPlayed: 3 });
  });

  it('keeps tiers and modes independent', () => {
    saveRoundResult(6, 'quick', { accuracy: 0.8, avgDistanceKm: 5 });
    saveRoundResult(10, 'quick', { accuracy: 0.4, avgDistanceKm: 30 });
    expect(loadProgress(6, 'quick')!.bestAccuracy).toBe(0.8);
    expect(loadProgress(10, 'quick')!.bestAccuracy).toBe(0.4);
    expect(loadProgress(6, 'full')).toBeNull();
  });
});
