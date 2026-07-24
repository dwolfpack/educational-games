// src/engine/scoring.ts
export interface ScoringResult {
  distanceKm: number;
  isCorrect: boolean;
  label: string;
  points: number;
}

export function evaluatePlacement(distanceKm: number, toleranceKm: number): ScoringResult {
  const isCorrect = distanceKm <= toleranceKm;

  let label: string;
  let points: number;
  if (distanceKm <= toleranceKm * 0.3) {
    label = 'מצוין! 🎯';
    points = 100;
  } else if (isCorrect) {
    label = 'טוב מאוד! 👍';
    points = 60;
  } else if (distanceKm <= toleranceKm * 2) {
    label = 'קרוב, נסה שוב';
    points = 0;
  } else {
    label = 'רחוק יותר, נסה שוב';
    points = 0;
  }

  return { distanceKm, isCorrect, label, points };
}
