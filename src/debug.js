// Developer helpers, enabled through the URL:
//   ?debug       show hitboxes, FPS and speed
//   ?start=950   start a run at 950 m (to test region transitions quickly); best score is not saved
//   ?seed=42     fixed obstacle sequence
//   ?power=yak   start a run with a power-up (momo, yak, flag, oxygen)
import { W } from './util.js';
import { POWERUPS } from './powerups.js';

const params = new URLSearchParams(location.search);

export const DEBUG = {
  enabled: params.has('debug'),
  startMeters: Math.max(0, Number(params.get('start')) || 0),
  seed: params.has('seed') ? Number(params.get('seed')) >>> 0 : null,
  // Only real power-up ids: inherited names like "constructor" are ignored.
  power: Object.prototype.hasOwnProperty.call(POWERUPS, params.get('power') ?? '') ? params.get('power') : null,
};

export class FpsCounter {
  constructor() {
    this.frames = 0;
    this.acc = 0;
    this.fps = 0;
  }
  tick(dt) {
    this.frames++;
    this.acc += dt;
    if (this.acc >= 0.5) {
      this.fps = Math.round(this.frames / this.acc);
      this.frames = 0;
      this.acc = 0;
    }
  }
}

export function drawDebug(ctx, game, fps) {
  ctx.save();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#00ff88';
  const p = game.player.hitbox();
  ctx.strokeRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = '#ff3366';
  for (const o of game.obstacles.active) {
    const r = o.hitbox();
    ctx.strokeRect(r.x, r.y, r.w, r.h);
  }
  const lines = [
    `fps ${fps}`,
    `speed ${Math.round(game.speed)} px/s`,
    `dist ${game.meters.toFixed(1)} m`,
    `region ${game.regions.current.id} lap ${game.regions.lap} blend ${game.regions.blend.toFixed(2)}`,
    `state ${game.state} obstacles ${game.obstacles.active.length}`,
  ];
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(W - 330, 66, 322, lines.length * 16 + 12);
  ctx.fillStyle = '#0f8';
  ctx.font = '13px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  lines.forEach((l, i) => ctx.fillText(l, W - 322, 72 + i * 16));
  ctx.restore();
}
