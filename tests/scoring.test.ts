// tests/scoring.test.ts
import { describe, it, expect } from 'vitest';
import { evaluatePlacement } from '../src/engine/scoring';

describe('evaluatePlacement', () => {
  it('marks a placement within tolerance as correct', () => {
    const result = evaluatePlacement(5, 15);
    expect(result.isCorrect).toBe(true);
    expect(result.distanceKm).toBe(5);
  });

  it('marks a placement beyond tolerance as incorrect', () => {
    const result = evaluatePlacement(20, 15);
    expect(result.isCorrect).toBe(false);
  });

  it('gives an excellent label and 100 points for very close placements', () => {
    const result = evaluatePlacement(2, 15); // <= 30% of tolerance
    expect(result.label).toBe('מצוין! 🎯');
    expect(result.points).toBe(100);
  });

  it('gives a good label and 60 points for correct-but-not-excellent placements', () => {
    const result = evaluatePlacement(10, 15);
    expect(result.label).toBe('טוב מאוד! 👍');
    expect(result.points).toBe(60);
  });

  it('gives a close-try-again label and 0 points for placements up to 2x tolerance', () => {
    const result = evaluatePlacement(25, 15);
    expect(result.label).toBe('קרוב, נסה שוב');
    expect(result.points).toBe(0);
  });

  it('gives a far-try-again label and 0 points for placements beyond 2x tolerance', () => {
    const result = evaluatePlacement(100, 15);
    expect(result.label).toBe('רחוק יותר, נסה שוב');
    expect(result.points).toBe(0);
  });
});
