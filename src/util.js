// Shared constants and small helpers.

// Logical game resolution. Everything is drawn in these units and scaled to fit the screen.
export const W = 960;
export const H = 540;
// Y coordinate of the running surface (the runner's feet).
export const GROUND_Y = 450;

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;

// Deterministic pseudo-random value in [0, 1) for a number. Used by the art so that
// procedurally placed scenery is stable as it scrolls past.
export function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Smooth 1D value noise in [0, 1].
export function noise1d(x, seed = 0) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash(i + seed * 1013), hash(i + 1 + seed * 1013), u);
}

// Small seeded RNG so a run can be reproduced (useful later for a daily challenge).
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
