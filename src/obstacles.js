// Spawns, moves, recycles and collides obstacles.
import { W, GROUND_Y, rectsOverlap } from './util.js';
import { CONFIG } from './config.js';

class Obstacle {
  set(def, x, timeOffset) {
    this.def = def;
    this.x = x;
    this.w = def.w;
    this.h = def.h;
    this.y = def.kind === 'HIGH' ? def.top : def.kind === 'GAP' ? GROUND_Y : GROUND_Y - def.h;
    this.timeOffset = timeOffset;
    return this;
  }

  hitbox() {
    const [l, t, r, b] = this.def.hit || [0, 0, 0, 0];
    return { x: this.x + l, y: this.y + t, w: this.w - l - r, h: this.h - t - b };
  }

  collides(player) {
    if (this.def.kind === 'GAP') {
      // Only a runner on the ground falls in, and only once their feet are well over the hole.
      return player.onGround && player.x > this.x + this.w * 0.22 && player.x < this.x + this.w * 0.78;
    }
    return rectsOverlap(player.hitbox(), this.hitbox());
  }

  draw(ctx, t) {
    this.def.draw(ctx, this.x, this.y, this.w, this.h, t + this.timeOffset);
  }
}

export class ObstacleField {
  constructor(rng) {
    this.rng = rng;
    this.active = [];
    this.pool = [];
    this.cooldown = 0;
  }

  reset(speed) {
    this.pool.push(...this.active);
    this.active.length = 0;
    this.cooldown = speed * CONFIG.firstObstacleDelay;
  }

  pick(defs, runMeters) {
    const available = defs.filter((d) => runMeters >= d.minRun);
    const total = available.reduce((s, d) => s + d.weight, 0);
    let r = this.rng() * total;
    for (const d of available) {
      r -= d.weight;
      if (r < 0) return d;
    }
    return available[available.length - 1];
  }

  update(dt, speed, region, runMeters) {
    const dx = speed * dt;
    for (const o of this.active) o.x -= dx;
    for (let i = this.active.length - 1; i >= 0; i--) {
      const o = this.active[i];
      if (o.x + o.w < -80) {
        this.pool.push(o);
        this.active.splice(i, 1);
      }
    }

    this.cooldown -= dx;
    if (this.cooldown <= 0) {
      const def = this.pick(region.obstacles, runMeters);
      const o = (this.pool.pop() || new Obstacle()).set(def, W + 40, this.rng() * 10);
      this.active.push(o);
      // Gap to the next obstacle is measured in travel time, so it stays fair at any speed.
      const extra = Math.max(CONFIG.minExtraGapTime, CONFIG.extraGapTime - runMeters / 4000);
      this.cooldown = def.w + speed * (CONFIG.minGapTime + this.rng() * extra);
    }
  }

  hit(player) {
    return this.active.find((o) => o.collides(player));
  }

  draw(ctx, t) {
    for (const o of this.active) o.draw(ctx, t);
  }
}
