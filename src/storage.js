// Saves progress in the browser (localStorage). Versioned key so the format can change later.
const KEY = 'neprunner.v1';

function defaults() {
  return { best: 0, regions: ['kathmandu'], muted: false, coins: 0, souvenirs: [] };
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    const data = raw ? JSON.parse(raw) : {};
    const save = { ...defaults(), ...data };
    if (!Array.isArray(save.regions)) save.regions = defaults().regions;
    if (typeof save.best !== 'number' || !isFinite(save.best)) save.best = 0;
    if (typeof save.coins !== 'number' || !isFinite(save.coins)) save.coins = 0;
    if (!Array.isArray(save.souvenirs)) save.souvenirs = [];
    return save;
  } catch {
    return defaults();
  }
}

export function writeSave(save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Storage can be unavailable (private browsing, full quota). The game still works.
  }
}
