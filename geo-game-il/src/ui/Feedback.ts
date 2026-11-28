// src/ui/Feedback.ts
import type { Feature } from '../data/features';
import type { ScoringResult } from '../engine/scoring';
import type { Session, GameMode } from '../engine/session';
import { sessionSummary } from '../engine/session';
import { saveRoundResult } from '../store/progress';
import type { AgeTier } from '../data/tiers';

export function showPlacementFeedback(container: HTMLElement, feature: Feature, result: ScoringResult): void {
  const existing = container.querySelector('.feedback-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'feedback-toast';
  toast.textContent = `${feature.nameHe}: ${result.label} (${result.distanceKm.toFixed(1)} ק"מ)`;
  container.appendChild(toast);

  setTimeout(() => toast.remove(), 2500);
}

export function showRoundSummary(
  container: HTMLElement,
  session: Session,
  tier: AgeTier,
  mode: GameMode,
  onRestart: () => void
): void {
  const summary = sessionSummary(session);
  const progress = saveRoundResult(tier, mode, {
    accuracy: summary.accuracy,
    avgDistanceKm: summary.avgDistanceKm,
    score: summary.totalScore,
  });

  container.innerHTML = '';

  const heading = document.createElement('h2');
  heading.className = 'round-summary__heading';
  heading.textContent = 'סיכום סבב';
  container.appendChild(heading);

  const stats = document.createElement('p');
  stats.className = 'round-summary__stat';
  stats.textContent = `נכונים: ${summary.correct} מתוך ${summary.total} | מרחק ממוצע: ${summary.avgDistanceKm.toFixed(1)} ק"מ`;
  container.appendChild(stats);

  const score = document.createElement('p');
  score.className = 'round-summary__stat';
  score.textContent = `ניקוד: ${summary.totalScore} | שיא ניקוד: ${progress.bestScore}`;
  container.appendChild(score);

  const best = document.createElement('p');
  best.className = 'round-summary__stat';
  best.textContent = `שיא: ${(progress.bestAccuracy * 100).toFixed(0)}% דיוק | שיחקתם ${progress.timesPlayed} פעמים`;
  container.appendChild(best);

  const restartButton = document.createElement('button');
  restartButton.className = 'round-summary__restart-button';
  restartButton.textContent = 'שחקו שוב';
  restartButton.addEventListener('click', onRestart);
  container.appendChild(restartButton);
}
