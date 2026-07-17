// store.js — localStorage wrapper, namespaced per active profile.
// Every key is scoped as "mk:<profileName>:<key>" so each child on the same
// device keeps their own progress. Global (non-profile) keys use "mk:__global__:".

const PREFIX = 'mk';
const GLOBAL = '__global__';

let activeProfile = GLOBAL;

function fullKey(key, profile) {
  return `${PREFIX}:${profile ?? activeProfile}:${key}`;
}

export const store = {
  setActiveProfile(name) {
    activeProfile = name || GLOBAL;
  },
  getActiveProfile() {
    return activeProfile;
  },
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(fullKey(key));
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(fullKey(key), JSON.stringify(value));
    } catch {
      /* storage full or unavailable — fail quietly, it's a game */
    }
  },
  // Global helpers (shared across profiles): the roster of names, last active.
  getGlobal(key, fallback = null) {
    try {
      const raw = localStorage.getItem(fullKey(key, GLOBAL));
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  setGlobal(key, value) {
    try {
      localStorage.setItem(fullKey(key, GLOBAL), JSON.stringify(value));
    } catch {
      /* ignore */
    }
  },
};
