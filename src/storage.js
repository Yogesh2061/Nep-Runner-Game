// Saves progress in the browser (localStorage). Versioned key so the format can change later.
const KEY = 'neprunner.v1';

function defaults() {
  return {
    best: 0,
    regions: ['kathmandu'],
    muted: false,
    coins: 0,
    souvenirs: [],
    characters: ['runner'], // unlocked characters
    selected: 'runner',
    scores: [], // top runs, best first: { m, coins, region, char, at }
    tutorialDone: false,
  };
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
    if (!Array.isArray(save.characters)) save.characters = ['runner'];
    if (!save.characters.includes('runner')) save.characters.unshift('runner');
    if (typeof save.selected !== 'string' || !save.characters.includes(save.selected)) save.selected = 'runner';
    if (!Array.isArray(save.scores)) save.scores = [];
    save.scores = save.scores.filter((r) => r && typeof r.m === 'number' && isFinite(r.m)).slice(0, 10);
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
