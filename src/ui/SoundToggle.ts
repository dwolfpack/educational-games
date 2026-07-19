// src/ui/SoundToggle.ts
const SOUND_PREF_KEY = 'geo-game-il:sound-enabled';

function isSoundEnabled(): boolean {
  return localStorage.getItem(SOUND_PREF_KEY) !== 'false';
}

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new AudioContext();
  }
  return audioContext;
}

function playTone(frequency: number, durationMs: number): void {
  if (!isSoundEnabled()) return;
  try {
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.frequency.value = frequency;
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    oscillator.start();
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
    oscillator.stop(ctx.currentTime + durationMs / 1000);
  } catch {
    // Audio is a non-essential enhancement; swallow any failure (e.g. autoplay
    // restrictions before a user gesture, or context creation errors) so the
    // game's control flow is never interrupted.
  }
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
