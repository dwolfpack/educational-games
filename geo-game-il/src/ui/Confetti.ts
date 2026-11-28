// src/ui/Confetti.ts
const COLORS = ['#ffcc00', '#ff7043', '#4fc3f7', '#66bb6a', '#ab47bc'];
const PARTICLE_COUNT = 14;
const DURATION_MS = 800;

let stylesInjected = false;

function injectStylesOnce(): void {
  if (stylesInjected) return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.textContent = `
@keyframes confetti-fall {
  0% { transform: translateY(0) rotate(0deg); opacity: 1; }
  100% { transform: translateY(120px) rotate(360deg); opacity: 0; }
}
.confetti-piece {
  position: fixed;
  top: 20%;
  width: 8px;
  height: 8px;
  pointer-events: none;
  z-index: 1000;
  animation: confetti-fall ${DURATION_MS}ms ease-in forwards;
}
`;
  document.head.appendChild(style);
}

export function burstConfetti(container: HTMLElement): void {
  injectStylesOnce();
  const rect = container.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = `${centerX + (Math.random() - 0.5) * 160}px`;
    piece.style.backgroundColor = COLORS[i % COLORS.length];
    piece.style.animationDelay = `${Math.random() * 100}ms`;
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), DURATION_MS + 150);
  }
}
