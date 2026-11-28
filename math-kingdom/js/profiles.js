// profiles.js — local name profiles (no accounts). The global roster lives in a
// shared key; each profile's data is namespaced by name via store.setActiveProfile.

import { store } from './store.js';

export const profiles = {
  list() {
    return store.getGlobal('roster', []);
  },
  add(name) {
    name = String(name || '').trim().slice(0, 16);
    if (!name) return null;
    const roster = store.getGlobal('roster', []);
    if (!roster.includes(name)) {
      roster.push(name);
      store.setGlobal('roster', roster);
    }
    return name;
  },
  remove(name) {
    const roster = store.getGlobal('roster', []).filter(n => n !== name);
    store.setGlobal('roster', roster);
  },
  setActive(name) {
    store.setActiveProfile(name);
    store.setGlobal('lastActive', name);
  },
  getActive() {
    return store.getActiveProfile();
  },
  lastActive() {
    return store.getGlobal('lastActive', null);
  },
  // Per-profile cosmetics (require an active profile).
  getAvatar() {
    return store.get('avatar', '🦊');
  },
  setAvatar(emoji) {
    store.set('avatar', emoji);
  },
  getTheme() {
    return store.get('theme', 'sunrise');
  },
  setTheme(id) {
    store.set('theme', id);
  },
};
