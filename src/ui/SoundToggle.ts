// src/ui/SoundToggle.ts
const SOUND_PREF_KEY = 'geo-game-il:sound-enabled';

function isSoundEnabled(): boolean {
  return localStorage.getItem(SOUND_PREF_KEY) !== 'false';
}

function playTone(frequency: number, durationMs: number): void {
  if (!isSoundEnabled()) return;
  const ctx = new AudioContext();
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.frequency.value = frequency;
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  gain.gain.setValueAtTime(0.2, ctx.currentTime);
  oscillator.start();
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
  oscillator.stop(ctx.currentTime + durationMs / 1000);
}

export function renderSoundToggle(container: HTMLElement): { playBlip: (kind: 'correct' | 'incorrect') => void } {
  const button = document.createElement('button');
  button.className = 'sound-toggle';
  const updateLabel = () => {
    button.textContent = isSoundEnabled() ? '🔊' : '🔇';
  };
  updateLabel();
  button.addEventListener('click', () => {
    localStorage.setItem(SOUND_PREF_KEY, (!isSoundEnabled()).toString());
    updateLabel();
  });
  container.appendChild(button);

  return {
    playBlip(kind: 'correct' | 'incorrect') {
      playTone(kind === 'correct' ? 880 : 220, 200);
    },
  };
}
