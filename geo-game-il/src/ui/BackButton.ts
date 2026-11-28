// src/ui/BackButton.ts
export interface BackButtonController {
  show: (onBack: () => void) => void;
  hide: () => void;
}

export function renderBackButton(container: HTMLElement): BackButtonController {
  const button = document.createElement('button');
  button.className = 'back-button';
  button.textContent = '🔙 חזרה';
  button.style.display = 'none';
  container.appendChild(button);

  let currentHandler: (() => void) | null = null;

  button.addEventListener('click', () => {
    if (currentHandler) currentHandler();
  });

  return {
    show(onBack: () => void) {
      currentHandler = onBack;
      button.style.display = '';
    },
    hide() {
      currentHandler = null;
      button.style.display = 'none';
    },
  };
}
