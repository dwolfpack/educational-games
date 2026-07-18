// src/ui/TierSelect.ts
import { AGE_TIERS, AgeTier } from '../data/tiers';

const TIER_LABELS: Record<AgeTier, string> = {
  6: 'גיל 6',
  10: 'גיל 10',
  13: 'גיל 13',
};

export function renderTierSelect(container: HTMLElement, onSelect: (tier: AgeTier) => void): void {
  container.innerHTML = '';
  const heading = document.createElement('h1');
  heading.textContent = 'בחרו גיל';
  container.appendChild(heading);

  const list = document.createElement('div');
  list.className = 'tier-select';
  for (const tier of AGE_TIERS) {
    const button = document.createElement('button');
    button.className = 'tier-select__button';
    button.textContent = TIER_LABELS[tier];
    button.addEventListener('click', () => onSelect(tier));
    list.appendChild(button);
  }
  container.appendChild(list);
}
