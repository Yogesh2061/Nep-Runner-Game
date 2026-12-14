// Spawns, moves, recycles and collides obstacles.
import { W, GROUND_Y, rectsOverlap } from './util.js';
import { CONFIG } from './config.js';

const SPAWN_X = W + 40;

class Obstacle {
  set(def, x, timeOffset) {
    this.def = def;
    this.x = x;
    this.w = def.w;
    this.h = def.h;
    this.baseY = def.kind === 'HIGH' ? def.top : def.kind === 'GAP' ? GROUND_Y : GROUND_Y - def.h;
    this.y = this.baseY + (def.yAt ? def.yAt(x) : 0);
    this.timeOffset = timeOffset;
    this.announced = false;
    this.ghost = false; // passed through harmlessly (oxygen / grace period)
    this.knocked = false; // sent flying by a momo rush or yak ride
    this.rot = 0;
    return this;
  }

  knock() {
    this.knocked = true;
    this.kvx = 380;
    this.kvy = -700;
  }

  move(dx, dt) {
    if (this.knocked) {
      this.x += this.kvx * dt - dx;
      this.y += this.kvy * dt;
      this.kvy += 2200 * dt;
      this.rot += 9 * dt;
      return;
    }
    this.x -= dx + (this.def.vx || 0) * dt;
    if (this.def.yAt) this.y = this.baseY + this.def.yAt(this.x);
  }

  hitbox() {
    const [l, t, r, b] = this.def.hit || [0, 0, 0, 0];
    return { x: this.x + l, y: this.y + t, w: this.w - l - r, h: this.h - t - b };
  }

  collides(player) {
    if (this.ghost || this.knocked) return false;
    if (this.def.kind === 'GAP') {
      // Only a runner on the ground falls in, and only once their feet are well over the hole.
      return player.onGround && player.x > this.x + this.w * 0.22 && player.x < this.x + this.w * 0.78;
    }
    return rectsOverlap(player.hitbox(), this.hitbox());
  }

  draw(ctx, t) {
    if (this.knocked) {
      ctx.save();
      ctx.translate(this.x + this.w / 2, this.y + this.h / 2);
      ctx.rotate(this.rot);
      ctx.translate(-(this.x + this.w / 2), -(this.y + this.h / 2));
      this.def.draw(ctx, this.x, this.y, this.w, this.h, t + this.timeOffset);
      ctx.restore();
      return;
    }
    this.def.draw(ctx, this.x, this.y, this.w, this.h, t + this.timeOffset);
  }
}

export class ObstacleField {
  constructor(rng, playerX) {
    this.rng = rng;
    this.playerX = playerX;
    this.active = [];
    this.pool = [];
    this.nextDef = null;
    this.nextArrival = 0;
  }

  reset(speed) {
    this.pool.push(...this.active);
    this.active.length = 0;
    this.nextDef = null;
    this.nextArrival = SPAWN_X - this.playerX + speed * CONFIG.firstObstacleDelay;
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

  // How far the world must scroll before an obstacle spawned now reaches the runner.
  // Obstacles that move on their own (cyclists, monks) arrive sooner or later than static ones.
  arrival(def, speed) {
    return ((SPAWN_X - this.playerX) * speed) / (speed + (def.vx || 0));
  }

  // onAppear(o): obstacle came on screen. onSpawn(o, gap): obstacle spawned, with `gap` px of clear
  // travel after it before the next one arrives (used to place coins and items).
  update(dt, speed, region, runMeters, onAppear, onSpawn) {
    const dx = speed * dt;
    for (const o of this.active) {
      o.move(dx, dt);
      if (!o.announced && o.x < W - 20) {
        o.announced = true;
        if (onAppear) onAppear(o);
      }
    }
    for (let i = this.active.length - 1; i >= 0; i--) {
      const o = this.active[i];
      if (o.x + o.w < -120 || o.y > 900) {
        this.pool.push(o);
        this.active.splice(i, 1);
      }
    }

    // Spacing is planned by arrival at the runner, measured in travel time, so it stays fair
    // at any speed and for obstacles that move on their own.
    this.nextArrival -= dx;
    if (!this.nextDef || !region.obstacles.includes(this.nextDef)) {
      this.nextDef = this.pick(region.obstacles, runMeters);
    }
    const def = this.nextDef;
    const arrive = this.arrival(def, speed);
    if (this.nextArrival <= arrive) {
      const o = (this.pool.pop() || new Obstacle()).set(def, SPAWN_X, this.rng() * 10);
      this.active.push(o);
      const extra = Math.max(CONFIG.minExtraGapTime, CONFIG.extraGapTime - runMeters / 4000);
      const gap = speed * (CONFIG.minGapTime + this.rng() * extra) * (region.gapScale || 1);
      const passing = (def.w * speed) / (speed + (def.vx || 0));
      this.nextArrival = arrive + passing + gap;
      this.nextDef = null;
      if (onSpawn) onSpawn(o, gap);
    }
  }

  // Clears the track ahead of the runner (after the lap-complete screen) and holds off the
  // next obstacle for a moment, so the run restarts fairly.
  clearAhead(x, speed) {
    for (let i = this.active.length - 1; i >= 0; i--) {
      const o = this.active[i];
      if (o.x > x + 20) {
        this.pool.push(o);
        this.active.splice(i, 1);
      }
    }
    this.nextDef = null;
    this.nextArrival = Math.max(this.nextArrival, speed * 1.5);
  }

  hit(player) {
    return this.active.find((o) => o.collides(player));
  }

  draw(ctx, t) {
    for (const o of this.active) o.draw(ctx, t);
  }
}
