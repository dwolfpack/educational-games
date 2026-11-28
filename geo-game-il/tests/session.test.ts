// tests/session.test.ts
import { describe, it, expect } from 'vitest';
import {
  createSession,
  currentFeature,
  recordPlacement,
  isSessionDone,
  sessionSummary,
} from '../src/engine/session';
import { FEATURES } from '../src/data/features';

describe('session engine', () => {
  it('creates a quick session with the tier-6 quick-practice count', () => {
    const session = createSession(6, 'quick');
    expect(session.items.length).toBe(8);
    expect(session.items.every((f) => f.tiers.includes(6))).toBe(true);
  });

  it('creates a full session with every tier-6 item', () => {
    const session = createSession(6, 'full');
    const tier6Count = FEATURES.filter((f) => f.tiers.includes(6)).length;
    expect(session.items.length).toBe(tier6Count);
  });

  it('advances through the session and records results', () => {
    const session = createSession(6, 'full');
    const feature = currentFeature(session)!;
    const result = recordPlacement(session, feature, { lat: feature.lat, lng: feature.lng }, 6);
    expect(result.isCorrect).toBe(true);
    expect(result.points).toBe(100);
    expect(session.index).toBe(1);
    expect(session.results.length).toBe(1);
    expect(session.results[0].points).toBe(100);
  });

  it('reports done once every item has been placed', () => {
    const session = createSession(6, 'quick');
    for (let i = 0; i < session.items.length; i++) {
      const feature = currentFeature(session)!;
      recordPlacement(session, feature, { lat: feature.lat, lng: feature.lng }, 6);
    }
    expect(isSessionDone(session)).toBe(true);
    expect(currentFeature(session)).toBeUndefined();
  });

  it('summarizes accuracy, average distance, and total score', () => {
    const session = createSession(6, 'quick');
    for (const feature of session.items) {
      recordPlacement(session, feature, { lat: feature.lat, lng: feature.lng }, 6);
    }
    const summary = sessionSummary(session);
    expect(summary.total).toBe(session.items.length);
    expect(summary.correct).toBe(session.items.length);
    expect(summary.accuracy).toBe(1);
    expect(summary.avgDistanceKm).toBeCloseTo(0, 6);
    expect(summary.totalScore).toBe(session.items.length * 100);
  });
});
