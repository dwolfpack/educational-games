// src/data/tiers.ts
export type AgeTier = 6 | 10 | 13;

export interface TierConfig {
  toleranceKm: number;
  quickPracticeCount: number;
}

export const TIER_CONFIG: Record<AgeTier, TierConfig> = {
  6: { toleranceKm: 25, quickPracticeCount: 8 },
  10: { toleranceKm: 15, quickPracticeCount: 10 },
  13: { toleranceKm: 8, quickPracticeCount: 10 },
};

export const AGE_TIERS: AgeTier[] = [6, 10, 13];
