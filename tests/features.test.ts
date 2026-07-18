// tests/features.test.ts
import { describe, it, expect } from 'vitest';
import { FEATURES } from '../src/data/features';
import { ISRAEL_BORDER } from '../src/data/israelBorder';

describe('feature data', () => {
  it('has unique ids', () => {
    const ids = FEATURES.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has at least 8 items for tier 6, 15 for tier 10, 25 for tier 13', () => {
    const count = (tier: 6 | 10 | 13) => FEATURES.filter((f) => f.tiers.includes(tier)).length;
    expect(count(6)).toBeGreaterThanOrEqual(8);
    expect(count(10)).toBeGreaterThanOrEqual(15);
    expect(count(13)).toBeGreaterThanOrEqual(25);
  });

  it('makes tier 6 a subset of tier 10, and tier 10 a subset of tier 13', () => {
    const tier6Ids = new Set(FEATURES.filter((f) => f.tiers.includes(6)).map((f) => f.id));
    const tier10Ids = new Set(FEATURES.filter((f) => f.tiers.includes(10)).map((f) => f.id));
    const tier13Ids = new Set(FEATURES.filter((f) => f.tiers.includes(13)).map((f) => f.id));
    for (const id of tier6Ids) expect(tier10Ids.has(id)).toBe(true);
    for (const id of tier10Ids) expect(tier13Ids.has(id)).toBe(true);
  });

  it('has valid Israel-range coordinates for every feature', () => {
    for (const f of FEATURES) {
      expect(f.lat).toBeGreaterThan(29);
      expect(f.lat).toBeLessThan(34);
      expect(f.lng).toBeGreaterThan(34);
      expect(f.lng).toBeLessThan(36);
    }
  });
});

describe('israel border', () => {
  it('has a closed polygon (first point equals last point)', () => {
    expect(ISRAEL_BORDER[0]).toEqual(ISRAEL_BORDER[ISRAEL_BORDER.length - 1]);
  });

  it('has at least 15 points for a recognizable shape', () => {
    expect(ISRAEL_BORDER.length).toBeGreaterThanOrEqual(15);
  });
});
