// The route across Nepal. Each region is plain data; to add one, write its art module and add an entry.
//
// Obstacle kinds:
//   LOW  - on the ground, jump over it
//   HIGH - hangs at head height, slide under it (top = y of its top edge)
//   GAP  - a hole in the running surface, jump over it
// Obstacle fields:
//   hit: [left, top, right, bottom] inset of the hitbox from the drawn box, in px (keeps collisions fair)
//   minRun: metres into a run before it can appear (eases new players in)
//   vx: its own speed towards the runner in px/s (negative = walking away, so it approaches slowly)
//   yAt(x): vertical offset as a function of screen x (swooping gliders, falling rocks)
//   sound: ambient sound played as it comes on screen (see audio.js)
// Region fields:
//   effect: weather (effects.js), gapScale: >1 spaces obstacles out
//   collectible / souvenirName: the region's souvenir (drawn in art/items.js), found once per lap
import { GROUND_Y, clamp } from './util.js';
import { CONFIG } from './config.js';
import { drawLowFlags } from './art/common.js';
import * as ktm from './art/kathmandu.js';
import * as bkt from './art/bhaktapur.js';
import * as pkr from './art/pokhara.js';
import * as ctw from './art/chitwan.js';
import * as lmb from './art/lumbini.js';
import * as mst from './art/mustang.js';
import * as nmc from './art/namche.js';
import * as ebc from './art/everest.js';

const layers = (m) => ({ far: m.far, mid: m.mid, near: m.near });

// Shared obstacles.
const dog = { id: 'dog', kind: 'LOW', w: 58, h: 40, hit: [8, 8, 8, 0], draw: ktm.drawDog, weight: 3, minRun: 0, sound: 'bark' };
const pothole = { id: 'pothole', kind: 'GAP', w: 86, h: 18, draw: ktm.drawPothole, weight: 2, minRun: 60 };
const flags = { id: 'flags', kind: 'HIGH', w: 90, h: 174, top: GROUND_Y - 220, hit: [10, 50, 10, 0], draw: drawLowFlags, weight: 2, minRun: 100, sound: 'flutter' };
const yak = { id: 'yak', kind: 'LOW', w: 96, h: 62, hit: [10, 12, 10, 0], draw: nmc.drawYak, weight: 3, minRun: 0, sound: 'yakbell' };

export const REGIONS = [
  {
    id: 'kathmandu',
    name: 'Kathmandu',
    nameNe: 'काठमाडौं',
    length: 1000,
    palette: ktm.palette,
    layers: layers(ktm),
    obstacles: [
      { id: 'tempo', kind: 'LOW', w: 112, h: 64, hit: [12, 14, 12, 0], draw: ktm.drawTempo, weight: 3, minRun: 0, sound: 'horn' },
      dog,
      { id: 'wires', kind: 'HIGH', w: 84, h: 174, top: GROUND_Y - 220, hit: [10, 30, 10, 0], draw: ktm.drawWires, weight: 2, minRun: 120, sound: 'buzz' },
      pothole,
    ],
    collectible: 'mask',
    souvenirName: 'Lakhey mask',
    fact: 'Swayambhunath is nicknamed the Monkey Temple. Its stupa has watched over the valley for more than 1,500 years.',
  },
  {
    id: 'bhaktapur',
    name: 'Bhaktapur',
    nameNe: 'भक्तपुर',
    length: 1000,
    palette: bkt.palette,
    layers: layers(bkt),
    obstacles: [
      { id: 'pots', kind: 'LOW', w: 72, h: 48, hit: [8, 8, 8, 0], draw: bkt.drawPots, weight: 3, minRun: 0 },
      dog,
      { id: 'pigeons', kind: 'HIGH', w: 90, h: 164, top: GROUND_Y - 210, hit: [8, 24, 8, 0], draw: bkt.drawPigeons, weight: 2, minRun: 120, sound: 'flutter' },
      pothole,
    ],
    collectible: 'juju-dhau',
    souvenirName: 'Juju dhau',
    fact: 'Nyatapola, the five-storey temple in Taumadhi Square, has stood since 1702 and survived the great earthquakes of 1934 and 2015.',
  },
  {
    id: 'pokhara',
    name: 'Pokhara',
    nameNe: 'पोखरा',
    length: 1000,
    palette: pkr.palette,
    layers: layers(pkr),
    obstacles: [
      { id: 'boat', kind: 'LOW', w: 118, h: 36, hit: [10, 10, 10, 0], draw: pkr.drawBoat, weight: 3, minRun: 0 },
      { id: 'cyclist', kind: 'LOW', w: 60, h: 66, hit: [10, 12, 10, 0], draw: pkr.drawCyclist, weight: 3, minRun: 0, vx: 110, sound: 'cycbell' },
      { id: 'glider', kind: 'HIGH', w: 100, h: 154, top: GROUND_Y - 200, hit: [28, 60, 28, 0], draw: pkr.drawSwoopGlider, yAt: pkr.swoopY, weight: 2, minRun: 60, sound: 'whoosh' },
      dog,
    ],
    collectible: 'paraglider-wing',
    souvenirName: 'Paragliding wing',
    fact: 'Machhapuchhre, the "Fish Tail", rises 6,993 m above Phewa Lake. It is sacred, and no one is allowed to climb to its summit.',
  },
  {
    id: 'chitwan',
    name: 'Chitwan',
    nameNe: 'चितवन',
    length: 1000,
    palette: ctw.palette,
    layers: layers(ctw),
    effect: 'leaves',
    obstacles: [
      { id: 'rhino', kind: 'LOW', w: 120, h: 64, hit: [10, 14, 10, 0], draw: ctw.drawRhino, weight: 3, minRun: 0, sound: 'snort' },
      { id: 'elephant', kind: 'LOW', w: 110, h: 76, hit: [14, 16, 14, 0], draw: ctw.drawElephant, weight: 2, minRun: 0, sound: 'trumpet' },
      { id: 'croc', kind: 'GAP', w: 112, h: 18, draw: ctw.drawCroc, weight: 2, minRun: 40, sound: 'splash' },
      { id: 'vines', kind: 'HIGH', w: 84, h: 174, top: GROUND_Y - 220, hit: [16, 40, 16, 0], draw: ctw.drawVines, weight: 2, minRun: 60, sound: 'chatter' },
    ],
    collectible: 'rhino-badge',
    souvenirName: 'Rhino badge',
    fact: 'Chitwan became Nepal\'s first national park in 1973. It is one of the last homes of the greater one-horned rhino.',
  },
  {
    id: 'lumbini',
    name: 'Lumbini',
    nameNe: 'लुम्बिनी',
    length: 1000,
    palette: lmb.palette,
    layers: layers(lmb),
    effect: 'petals',
    gapScale: 1.5, // a gentle, peaceful stretch
    obstacles: [
      { id: 'monk', kind: 'LOW', w: 34, h: 66, hit: [6, 12, 6, 0], draw: lmb.drawMonk, weight: 3, minRun: 0, vx: -45, sound: 'om' },
      { id: 'lamps', kind: 'LOW', w: 64, h: 34, hit: [6, 10, 6, 0], draw: lmb.drawLamps, weight: 2, minRun: 0 },
      { id: 'lotus', kind: 'GAP', w: 92, h: 18, draw: lmb.drawLotusPond, weight: 2, minRun: 40 },
      flags,
    ],
    collectible: 'lotus',
    souvenirName: 'Lotus flower',
    fact: 'Lumbini is the birthplace of Siddhartha Gautama, the Buddha. Emperor Ashoka raised a stone pillar here around 249 BCE.',
  },
  {
    id: 'mustang',
    name: 'Mustang',
    nameNe: 'मुस्ताङ',
    length: 1000,
    palette: mst.palette,
    layers: layers(mst),
    effect: 'wind',
    obstacles: [
      { id: 'boulder', kind: 'LOW', w: 68, h: 50, hit: [8, 10, 8, 0], draw: mst.drawBoulder, weight: 2, minRun: 0 },
      { id: 'rockfall', kind: 'LOW', w: 58, h: 46, hit: [6, 6, 6, 0], draw: mst.drawFallingRock, yAt: mst.rockfallY, weight: 3, minRun: 0, sound: 'rumble' },
      { id: 'ravine', kind: 'GAP', w: 100, h: 18, draw: mst.drawRavine, weight: 2, minRun: 40 },
      { id: 'ledge', kind: 'HIGH', w: 100, h: 184, top: GROUND_Y - 230, hit: [12, 40, 12, 0], draw: mst.drawLedge, weight: 2, minRun: 60 },
    ],
    collectible: 'apple',
    souvenirName: 'Mustang apple',
    fact: 'Mustang\'s cliffs hide about 10,000 man-made "sky caves", some dug thousands of years ago. Its apples are famous across Nepal.',
  },
  {
    id: 'namche',
    name: 'Namche Bazaar',
    nameNe: 'नाम्चे बजार',
    length: 1000,
    palette: nmc.palette,
    layers: layers(nmc),
    effect: 'snow',
    obstacles: [
      yak,
      { id: 'porter', kind: 'LOW', w: 44, h: 80, hit: [6, 14, 6, 0], draw: nmc.drawPorter, weight: 3, minRun: 0, vx: -35 },
      { id: 'bridge', kind: 'GAP', w: 112, h: 18, draw: nmc.drawBridgeGap, weight: 2, minRun: 40 },
      flags,
    ],
    collectible: 'prayer-flag',
    souvenirName: 'Prayer flags',
    fact: 'Namche Bazaar, at about 3,440 m, is the Sherpa capital and the gateway to Everest. Its Saturday market draws traders from all over the Khumbu.',
  },
  {
    id: 'everest',
    name: 'Everest Base Camp',
    nameNe: 'सगरमाथा आधार शिविर',
    length: 1000,
    palette: ebc.palette,
    layers: layers(ebc),
    effect: 'blizzard',
    obstacles: [
      { id: 'ice', kind: 'LOW', w: 66, h: 56, hit: [8, 10, 8, 0], draw: ebc.drawIceBlock, weight: 3, minRun: 0, sound: 'crack' },
      yak,
      { id: 'crevasse', kind: 'GAP', w: 116, h: 18, draw: ebc.drawCrevasse, weight: 2, minRun: 40 },
      { id: 'serac', kind: 'HIGH', w: 96, h: 184, top: GROUND_Y - 230, hit: [8, 50, 8, 0], draw: ebc.drawSerac, weight: 2, minRun: 60, sound: 'crack' },
    ],
    collectible: 'summit-flag',
    souvenirName: 'Summit flag',
    fact: 'Everest, Sagarmatha in Nepali, stands 8,848.86 m tall: the height Nepal and China announced together in 2020.',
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
