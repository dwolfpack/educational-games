// tests/distance.test.ts
import { describe, it, expect } from 'vitest';
import { haversineDistanceKm } from '../src/map/distance';

describe('haversineDistanceKm', () => {
  it('returns 0 for identical points', () => {
    const p = { lat: 32.0853, lng: 34.7818 };
    expect(haversineDistanceKm(p, p)).toBeCloseTo(0, 6);
  });

  it('returns the known real-world distance between Jerusalem and Tel Aviv (~54km)', () => {
    const jerusalem = { lat: 31.7683, lng: 35.2137 };
    const telAviv = { lat: 32.0853, lng: 34.7818 };
    const d = haversineDistanceKm(jerusalem, telAviv);
    expect(d).toBeGreaterThan(50);
    expect(d).toBeLessThan(60);
  });

  it('is symmetric', () => {
    const a = { lat: 32.7940, lng: 34.9896 };
    const b = { lat: 29.5581, lng: 34.9482 };
    expect(haversineDistanceKm(a, b)).toBeCloseTo(haversineDistanceKm(b, a), 9);
  });
});
