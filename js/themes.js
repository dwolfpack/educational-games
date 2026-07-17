// themes.js — palette themes. Applying a theme swaps CSS custom properties on
// :root so the whole app recolors instantly. "sunrise" is the free default.

export const THEMES = {
  sunrise: {
    name: 'זריחה', cost: 0, swatch: ['#6b4de6', '#ff6b6b', '#ffd23f'],
    vars: {
      '--bg': '#f2f4ff', '--bg-2': '#e9ecff', '--ink': '#20214a', '--ink-soft': '#5b5d86',
      '--card': '#ffffff', '--brand': '#6b4de6', '--coral': '#ff6b6b', '--sun': '#ffd23f',
      '--mint': '#2ec4b6', '--sky': '#4cc9f0', '--shadow': 'rgba(43,45,80,.14)',
    },
  },
  night: {
    name: 'ממלכת הלילה', cost: 60, swatch: ['#1b1440', '#c77dff', '#ffd23f'],
    vars: {
      '--bg': '#150f33', '--bg-2': '#1f1750', '--ink': '#f4f2ff', '--ink-soft': '#b6b0e0',
      '--card': '#241a5c', '--brand': '#c77dff', '--coral': '#ff6b9d', '--sun': '#ffd23f',
      '--mint': '#5eead4', '--sky': '#67e8f9', '--shadow': 'rgba(0,0,0,.4)',
    },
  },
  candy: {
    name: 'ממתקים', cost: 40, swatch: ['#ff4d94', '#ffa1cf', '#fff0b3'],
    vars: {
      '--bg': '#fff0f6', '--bg-2': '#ffe3ef', '--ink': '#5a1a3a', '--ink-soft': '#a5648a',
      '--card': '#ffffff', '--brand': '#ff4d94', '--coral': '#ff7eb6', '--sun': '#ffcf4d',
      '--mint': '#4dd6c1', '--sky': '#7cc7ff', '--shadow': 'rgba(160,40,100,.16)',
    },
  },
  ocean: {
    name: 'ים עמוק', cost: 40, swatch: ['#0077b6', '#00b4d8', '#90e0ef'],
    vars: {
      '--bg': '#e6f7fb', '--bg-2': '#d3eef7', '--ink': '#03395e', '--ink-soft': '#3f7ea3',
      '--card': '#ffffff', '--brand': '#0077b6', '--coral': '#ff8f6b', '--sun': '#ffd23f',
      '--mint': '#00b4d8', '--sky': '#48cae4', '--shadow': 'rgba(3,57,94,.16)',
    },
  },
  forest: {
    name: 'יער קסום', cost: 40, swatch: ['#2d6a4f', '#95d5b2', '#ffd23f'],
    vars: {
      '--bg': '#effaf1', '--bg-2': '#ddf3e2', '--ink': '#14361f', '--ink-soft': '#4a7a58',
      '--card': '#ffffff', '--brand': '#2d6a4f', '--coral': '#ff8b5e', '--sun': '#f2c14e',
      '--mint': '#40916c', '--sky': '#74c69d', '--shadow': 'rgba(20,54,31,.16)',
    },
  },
};

export function applyTheme(id) {
  const t = THEMES[id] || THEMES.sunrise;
  const root = document.documentElement;
  for (const [k, v] of Object.entries(t.vars)) root.style.setProperty(k, v);
  root.dataset.theme = id;
}
