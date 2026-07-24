// tests/features.test.ts
import { describe, it, expect } from 'vitest';
import { FEATURES } from '../src/data/features';
import { ISRAEL_BORDER, GAZA_STRIP, WEST_BANK, DEAD_SEA, SEA_OF_GALILEE } from '../src/data/israelBorder';

describe('feature data', () => {
  it('has unique ids', () => {
    const ids = FEATURES.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has at least 9 items for tier 6, 15 for tier 10, 25 for tier 13', () => {
    const count = (tier: 6 | 10 | 13) => FEATURES.filter((f) => f.tiers.includes(tier)).length;
    expect(count(6)).toBeGreaterThanOrEqual(9);
    expect(count(10)).toBeGreaterThanOrEqual(15);
    expect(count(13)).toBeGreaterThanOrEqual(25);
  });

  it('includes the Red Sea as a tier-6/10/13 item', () => {
    const redSea = FEATURES.find((f) => f.id === 'red-sea');
    expect(redSea).toBeDefined();
    expect(redSea!.type).toBe('sea');
    expect(redSea!.tiers).toContain(6);
    expect(redSea!.tiers).toContain(10);
    expect(redSea!.tiers).toContain(13);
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

  it('has a much more detailed shape than the old 23-point stylized version', () => {
    expect(ISRAEL_BORDER.length).toBeGreaterThanOrEqual(80);
  });
});

describe('gaza strip', () => {
  it('has a closed polygon (first point equals last point)', () => {
    expect(GAZA_STRIP[0]).toEqual(GAZA_STRIP[GAZA_STRIP.length - 1]);
  });

  it('has at least 5 points', () => {
    expect(GAZA_STRIP.length).toBeGreaterThanOrEqual(5);
  });

  it('sits within the expected coastal-strip coordinate range', () => {
    for (const p of GAZA_STRIP) {
      expect(p.lat).toBeGreaterThan(31);
      expect(p.lat).toBeLessThan(31.7);
      expect(p.lng).toBeGreaterThan(34);
      expect(p.lng).toBeLessThan(34.6);
    }
  });
});

describe('west bank', () => {
  it('has a closed polygon (first point equals last point)', () => {
    expect(WEST_BANK[0]).toEqual(WEST_BANK[WEST_BANK.length - 1]);
  });

  it('has at least 20 points', () => {
    expect(WEST_BANK.length).toBeGreaterThanOrEqual(20);
  });

  it('sits within the expected inland coordinate range', () => {
    for (const p of WEST_BANK) {
      expect(p.lat).toBeGreaterThan(31.3);
      expect(p.lat).toBeLessThan(32.6);
      expect(p.lng).toBeGreaterThan(34.8);
      expect(p.lng).toBeLessThan(35.7);
    }
  });
});

describe('dead sea shape', () => {
  it('has a closed polygon (first point equals last point)', () => {
    expect(DEAD_SEA[0]).toEqual(DEAD_SEA[DEAD_SEA.length - 1]);
  });

  it('has at least 8 points', () => {
    expect(DEAD_SEA.length).toBeGreaterThanOrEqual(8);
  });

  it('sits within the expected coordinate range', () => {
    for (const p of DEAD_SEA) {
      expect(p.lat).toBeGreaterThan(31.2);
      expect(p.lat).toBeLessThan(31.8);
      expect(p.lng).toBeGreaterThan(35.3);
      expect(p.lng).toBeLessThan(35.7);
    }
  });
});

describe('sea of galilee shape', () => {
  it('has a closed polygon (first point equals last point)', () => {
    expect(SEA_OF_GALILEE[0]).toEqual(SEA_OF_GALILEE[SEA_OF_GALILEE.length - 1]);
  });

  it('has at least 8 points', () => {
    expect(SEA_OF_GALILEE.length).toBeGreaterThanOrEqual(8);
  });

  it('sits within the expected coordinate range', () => {
    for (const p of SEA_OF_GALILEE) {
      expect(p.lat).toBeGreaterThan(32.6);
      expect(p.lat).toBeLessThan(33.0);
      expect(p.lng).toBeGreaterThan(35.4);
      expect(p.lng).toBeLessThan(35.7);
    }
  });
});
