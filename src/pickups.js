// Coins, power-up items and souvenirs placed along the route.
//
// Coins are laid out relative to obstacles so they are always collectable:
//   - an arc following the jump path over LOW obstacles and GAPs
//   - a low line under HIGH obstacles, collected while sliding
//   - straight rows in the open stretches between obstacles
import { GROUND_Y, rectsOverlap } from './util.js';
import { CONFIG } from './config.js';
import { drawCoin, drawPowerItem, drawSouvenir } from './art/items.js';

const AIR_TIME = (2 * CONFIG.jumpVelocity) / CONFIG.gravity;
const PEAK = (CONFIG.jumpVelocity * CONFIG.jumpVelocity) / (2 * CONFIG.gravity);
const COIN_R = 10;
const SPACING = 38;
const MAGNET_RANGE = 320;

export const ITEM_Y = { power: GROUND_Y - 48, souvenir: GROUND_Y - 122 };

export class Pickups {
  constructor(rng) {
    this.rng = rng;
    this.coins = [];
    this.items = [];
    this.sparks = [];
  }

  reset() {
    this.coins.length = 0;
    this.items.length = 0;
    this.sparks.length = 0;
  }

  addCoin(x, y) {
    this.coins.push({ x, y, phase: this.rng() * 6.28, homing: false });
  }

  arc(cx, speed) {
    const a = (speed * AIR_TIME) / 2;
    const n = 7;
    for (let i = 0; i < n; i++) {
      const d = -a * 0.75 + (i * 1.5 * a) / (n - 1);
      const h = PEAK * (1 - (d / a) ** 2);
      this.addCoin(cx + d, GROUND_Y - 36 - h);
    }
  }

  slideLine(x, w) {
    for (let cx = x - 24; cx <= x + w + 24; cx += 34) this.addCoin(cx, GROUND_Y - 16);
  }

  row(x0, x1) {
    const n = Math.min(9, Math.floor((x1 - x0) / SPACING));
    for (let i = 0; i <= n; i++) this.addCoin(x0 + i * SPACING, GROUND_Y - 30);
  }

  addItem(kind, id, x) {
    this.items.push({ kind, id, x, y: ITEM_Y[kind], baseY: ITEM_Y[kind], phase: this.rng() * 6.28 });
  }

  // Called whenever an obstacle spawns. gap = clear travel (px) after it before the next one arrives.
  // want: { power: id | null, souvenir: id | null }. Returns 'power', 'souvenir' or null (what was placed).
  onObstacle(o, gap, speed, want) {
    const def = o.def;
    if (!def.vx && this.rng() < 0.55) {
      if (def.kind === 'HIGH') this.slideLine(o.x, o.w);
      else this.arc(o.x + o.w / 2, speed);
    }
    const x0 = o.x + o.w + speed * 0.3;
    const x1 = o.x + o.w + gap - speed * 0.45;
    if (x1 - x0 < 60) return null;
    const mid = (x0 + x1) / 2;
    if (want.souvenir) {
      this.addItem('souvenir', want.souvenir, mid);
      return 'souvenir';
    }
    if (want.power) {
      this.addItem('power', want.power, mid);
      return 'power';
    }
    if (this.rng() < 0.5) this.row(x0, x1);
    return null;
  }

  update(dt, dx, hb, magnet, onCoin, onItem) {
    const pcx = hb.x + hb.w / 2;
    const pcy = hb.y + hb.h / 2;
    const grab = { x: hb.x - 6, y: hb.y - 6, w: hb.w + 12, h: hb.h + 12 };

    for (let i = this.coins.length - 1; i >= 0; i--) {
      const c = this.coins[i];
      if (c.homing) {
        const ddx = pcx - c.x;
        const ddy = pcy - c.y;
        const d = Math.hypot(ddx, ddy) || 1;
        const step = Math.min(d, 1100 * dt);
        c.x += (ddx / d) * step;
        c.y += (ddy / d) * step;
      } else {
        c.x -= dx;
        if (magnet && c.x > pcx - 40 && Math.hypot(c.x - pcx, c.y - pcy) < MAGNET_RANGE) c.homing = true;
      }
      if (rectsOverlap(grab, { x: c.x - COIN_R, y: c.y - COIN_R, w: COIN_R * 2, h: COIN_R * 2 })) {
        this.coins.splice(i, 1);
        this.sparkle(c.x, c.y, '#ffd75a', 5);
        onCoin(c);
      } else if (c.x < -30) {
        this.coins.splice(i, 1);
      }
    }

    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.x -= dx;
      it.phase += dt;
      it.y = it.baseY + Math.sin(it.phase * 3) * 5;
      if (rectsOverlap(grab, { x: it.x - 18, y: it.y - 18, w: 36, h: 36 })) {
        this.items.splice(i, 1);
        this.sparkle(it.x, it.y, it.kind === 'souvenir' ? '#ffe08a' : '#ffffff', 14);
        onItem(it);
      } else if (it.x < -40) {
        this.items.splice(i, 1);
      }
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt - dx;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
  }

  sparkle(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const v = 80 + this.rng() * 120;
      this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.35, color });
    }
  }

  draw(ctx, t) {
    for (const c of this.coins) drawCoin(ctx, c.x, c.y, t, c.phase);
    for (const it of this.items) {
      if (it.kind === 'power') drawPowerItem(ctx, it.id, it.x, it.y, t);
      else drawSouvenir(ctx, it.id, it.x, it.y, t);
    }
    for (const s of this.sparks) {
      ctx.globalAlpha = Math.max(0, s.life / 0.35);
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x - 2, s.y - 2, 4, 4);
    }
    ctx.globalAlpha = 1;
  }
}
