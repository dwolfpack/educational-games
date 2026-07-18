// src/engine/scoring.ts
export interface ScoringResult {
  distanceKm: number;
  isCorrect: boolean;
  label: string;
}

export function evaluatePlacement(distanceKm: number, toleranceKm: number): ScoringResult {
  const isCorrect = distanceKm <= toleranceKm;

  let label: string;
  if (distanceKm <= toleranceKm * 0.3) {
    label = 'מצוין! 🎯';
  } else if (isCorrect) {
    label = 'טוב מאוד! 👍';
  } else if (distanceKm <= toleranceKm * 2) {
    label = 'קרוב, נסה שוב';
  } else {
    label = 'רחוק יותר, נסה שוב';
  }

  return { distanceKm, isCorrect, label };
}
