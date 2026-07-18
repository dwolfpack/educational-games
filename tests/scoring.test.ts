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

  it('gives an excellent label for very close placements', () => {
    const result = evaluatePlacement(2, 15); // <= 30% of tolerance
    expect(result.label).toBe('מצוין! 🎯');
  });

  it('gives a good label for correct-but-not-excellent placements', () => {
    const result = evaluatePlacement(10, 15);
    expect(result.label).toBe('טוב מאוד! 👍');
  });

  it('gives a close-try-again label for placements up to 2x tolerance', () => {
    const result = evaluatePlacement(25, 15);
    expect(result.label).toBe('קרוב, נסה שוב');
  });

  it('gives a far-try-again label for placements beyond 2x tolerance', () => {
    const result = evaluatePlacement(100, 15);
    expect(result.label).toBe('רחוק יותר, נסה שוב');
  });
});
