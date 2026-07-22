// src/main.ts
import { renderTierSelect } from './ui/TierSelect';
import { renderModeSelect } from './ui/ModeSelect';
import { renderGameBoard } from './ui/GameBoard';
import { showPlacementFeedback, showRoundSummary } from './ui/Feedback';
import { renderSoundToggle } from './ui/SoundToggle';
import { renderBackButton } from './ui/BackButton';
import { burstConfetti } from './ui/Confetti';
import { createSession } from './engine/session';
import type { AgeTier } from './data/tiers';
import type { GameMode } from './engine/session';

const app = document.querySelector<HTMLDivElement>('#app')!;

const headerBar = document.createElement('div');
headerBar.className = 'header-bar';
const backButton = renderBackButton(headerBar);
const { playBlip } = renderSoundToggle(headerBar);

const screenEl = document.createElement('div');
screenEl.className = 'screen';

app.innerHTML = '';
app.appendChild(headerBar);
app.appendChild(screenEl);

function showTierSelect(): void {
  backButton.hide();
  renderTierSelect(screenEl, (tier) => showModeSelect(tier));
}

function showModeSelect(tier: AgeTier): void {
  backButton.show(() => showTierSelect());
  renderModeSelect(screenEl, tier, (mode) => startGame(tier, mode));
}

function startGame(tier: AgeTier, mode: GameMode): void {
  backButton.show(() => showModeSelect(tier));
  const session = createSession(tier, mode);
  renderGameBoard(screenEl, session, tier, {
    onPlacement: (feature, result) => {
      playBlip(result.isCorrect ? 'correct' : 'incorrect');
      showPlacementFeedback(screenEl, feature, result);
      if (result.isCorrect) {
        burstConfetti(screenEl);
      }
    },
    onSessionDone: () => {
      backButton.hide();
      showRoundSummary(screenEl, session, tier, mode, () => showTierSelect());
    },
  });
}

showTierSelect();
