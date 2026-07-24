// src/engine/session.ts
import type { Feature } from '../data/features';
import { FEATURES } from '../data/features';
import type { AgeTier } from '../data/tiers';
import { TIER_CONFIG } from '../data/tiers';
import type { LatLng } from '../map/projection';
import { haversineDistanceKm } from '../map/distance';
import { evaluatePlacement } from './scoring';
import type { ScoringResult } from './scoring';

export type GameMode = 'quick' | 'full';

export interface SessionResult {
  featureId: string;
  distanceKm: number;
  isCorrect: boolean;
  points: number;
}

export interface Session {
  items: Feature[];
  index: number;
  results: SessionResult[];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createSession(tier: AgeTier, mode: GameMode): Session {
  const pool = FEATURES.filter((f) => f.tiers.includes(tier));
  const shuffled = shuffle(pool);
  const items = mode === 'quick' ? shuffled.slice(0, TIER_CONFIG[tier].quickPracticeCount) : shuffled;
  return { items, index: 0, results: [] };
}

export function currentFeature(session: Session): Feature | undefined {
  return session.items[session.index];
}

export function recordPlacement(
  session: Session,
  feature: Feature,
  dropLatLng: LatLng,
  tier: AgeTier
): ScoringResult {
  const distanceKm = haversineDistanceKm({ lat: feature.lat, lng: feature.lng }, dropLatLng);
  const result = evaluatePlacement(distanceKm, TIER_CONFIG[tier].toleranceKm);
  session.results.push({ featureId: feature.id, distanceKm, isCorrect: result.isCorrect, points: result.points });
  session.index += 1;
  return result;
}

export function isSessionDone(session: Session): boolean {
  return session.index >= session.items.length;
}

export function sessionSummary(session: Session) {
  const total = session.results.length;
  const correct = session.results.filter((r) => r.isCorrect).length;
  const avgDistanceKm = total === 0 ? 0 : session.results.reduce((sum, r) => sum + r.distanceKm, 0) / total;
  const totalScore = session.results.reduce((sum, r) => sum + r.points, 0);
  return { total, correct, accuracy: total === 0 ? 0 : correct / total, avgDistanceKm, totalScore };
}
