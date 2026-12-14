// The route across Nepal. Each region is plain data; to add one, write its art module and add an entry.
//
// Obstacle kinds:
//   LOW  - on the ground, jump over it
//   HIGH - hangs at head height, slide under it (top = y of its top edge)
//   GAP  - a hole in the running surface, jump over it
// hit: [left, top, right, bottom] inset of the hitbox from the drawn box, in px (keeps collisions fair).
// minRun: metres into a run before this obstacle can appear (eases new players in).
import { GROUND_Y, clamp } from './util.js';
import { CONFIG } from './config.js';
import * as ktm from './art/kathmandu.js';
import * as bkt from './art/bhaktapur.js';

const dog = { id: 'dog', kind: 'LOW', w: 58, h: 40, hit: [8, 8, 8, 0], draw: ktm.drawDog, weight: 3, minRun: 0 };
const pothole = { id: 'pothole', kind: 'GAP', w: 86, h: 18, draw: ktm.drawPothole, weight: 2, minRun: 60 };

export const REGIONS = [
  {
    id: 'kathmandu',
    name: 'Kathmandu',
    nameNe: 'काठमाडौं',
    length: 1000,
    palette: ktm.palette,
    layers: { far: ktm.far, mid: ktm.mid, near: ktm.near },
    obstacles: [
      { id: 'tempo', kind: 'LOW', w: 112, h: 64, hit: [12, 14, 12, 0], draw: ktm.drawTempo, weight: 3, minRun: 0 },
      dog,
      { id: 'wires', kind: 'HIGH', w: 84, h: 174, top: GROUND_Y - 220, hit: [10, 30, 10, 0], draw: ktm.drawWires, weight: 2, minRun: 120 },
      pothole,
    ],
    collectible: 'mask', // used from Phase 3
    fact: 'Swayambhunath is nicknamed the Monkey Temple. Its stupa has watched over the valley for more than 1,500 years.',
  },
  {
    id: 'bhaktapur',
    name: 'Bhaktapur',
    nameNe: 'भक्तपुर',
    length: 1000,
    palette: bkt.palette,
    layers: { far: bkt.far, mid: bkt.mid, near: bkt.near },
    obstacles: [
      { id: 'pots', kind: 'LOW', w: 72, h: 48, hit: [8, 8, 8, 0], draw: bkt.drawPots, weight: 3, minRun: 0 },
      dog,
      { id: 'pigeons', kind: 'HIGH', w: 90, h: 164, top: GROUND_Y - 210, hit: [8, 24, 8, 0], draw: bkt.drawPigeons, weight: 2, minRun: 120 },
      pothole,
    ],
    collectible: 'juju-dhau',
    fact: 'Nyatapola, the five-storey temple in Taumadhi Square, has stood since 1702 and survived the great earthquakes of 1934 and 2015.',
  },
];

// Tracks which region the runner is in, and blends between regions at each boundary.
export class RegionManager {
  constructor(regions) {
    this.regions = regions;
    this.total = regions.reduce((sum, r) => sum + r.length, 0);
    this.reset(0);
  }

  locate(m) {
    const lap = Math.floor(m / this.total);
    let rest = m - lap * this.total;
    let index = 0;
    while (index < this.regions.length - 1 && rest >= this.regions[index].length) {
      rest -= this.regions[index].length;
      index++;
    }
    return { lap, index, into: rest };
  }

  reset(m) {
    const loc = this.locate(m);
    this.lap = loc.lap;
    this.index = loc.index;
    this.into = loc.into;
    this.previous = null;
    this.blend = 1;
    this.entered = true;
  }

  update(m) {
    const loc = this.locate(m);
    this.into = loc.into;
    if (loc.index !== this.index || loc.lap !== this.lap) {
      this.previous = this.current;
      this.index = loc.index;
      this.lap = loc.lap;
      this.entered = true;
    }
    if (this.previous) {
      this.blend = clamp(loc.into / CONFIG.crossfadeMeters, 0, 1);
      if (this.blend >= 1) this.previous = null;
    } else {
      this.blend = 1;
    }
  }

  // True once each time a new region is entered (including the start of a run).
  consumeEntered() {
    const e = this.entered;
    this.entered = false;
    return e;
  }

  get current() {
    return this.regions[this.index];
  }

  get speedMultiplier() {
    return 1 + CONFIG.lapSpeedBonus * this.lap;
  }
}
