// src/ui/ModeSelect.ts
import type { AgeTier } from '../data/tiers';
import type { GameMode } from '../engine/session';

export function renderModeSelect(
  container: HTMLElement,
  tier: AgeTier,
  onSelect: (mode: GameMode) => void
): void {
  container.innerHTML = '';
  const heading = document.createElement('h1');
  heading.textContent = `גיל ${tier} — בחרו מצב משחק`;
  container.appendChild(heading);

  const list = document.createElement('div');
  list.className = 'mode-select';

  const quickButton = document.createElement('button');
  quickButton.className = 'mode-select__button';
  quickButton.textContent = 'תרגול מהיר';
  quickButton.addEventListener('click', () => onSelect('quick'));
  list.appendChild(quickButton);

  const fullButton = document.createElement('button');
  fullButton.className = 'mode-select__button';
  fullButton.textContent = 'אתגר המפה המלא';
  fullButton.addEventListener('click', () => onSelect('full'));
  list.appendChild(fullButton);

  container.appendChild(list);
}
