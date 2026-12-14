// Weather and ambient particles per region:
//   leaves   - jungle leaves drifting down (Chitwan)
//   petals   - pink petals floating in the calm air (Lumbini)
//   wind     - strong gusts with flying dust; jumps float a little further while a gust blows (Mustang)
//   snow     - light snowfall (Namche Bazaar)
//   blizzard - heavy snow, and every so often a whiteout that hides the path far ahead (Everest Base Camp)
import { W, H, clamp } from './util.js';

const SPECS = {
  leaves: { count: 14, colors: ['#5f9a3f', '#7fb04f', '#a7a63c'], size: [3, 5], fall: [25, 50], drift: 10, sway: 40, shape: 'leaf' },
  petals: { count: 22, colors: ['#f5a3c0', '#f8c6d6', '#fff0f5'], size: [2.5, 4], fall: [15, 35], drift: 25, sway: 35, shape: 'leaf' },
  snow: { count: 70, colors: ['#ffffff'], size: [1.2, 3], fall: [40, 90], drift: 0, sway: 20, shape: 'dot' },
  blizzard: { count: 240, colors: ['#ffffff'], size: [1.2, 3.5], fall: [100, 190], drift: -420, sway: 30, shape: 'dot' },
  dust: { count: 60, colors: ['rgba(214,170,120,0.55)', 'rgba(255,240,220,0.45)'], size: [1, 2], fall: [-10, 25], drift: -900, sway: 0, shape: 'streak' },
};

const rand = (a, b) => a + Math.random() * (b - a);

export class Effects {
  constructor() {
    this.parts = [];
    this.fogScale = 1; // the Sherpa sees through blizzards
    this.reset();
  }

  reset() {
    this.parts.length = 0;
    this.time = 0;
    this.gust = 0;
    this.fog = 0;
    this.events = [];
    this.wasGusting = false;
    this.wasStorming = false;
  }

  // Jumps float a little while a gust blows.
  get gravityScale() {
    return 1 - 0.18 * this.gust;
  }

  update(dt, region, blend, speed) {
    this.time += dt;
    this.events.length = 0;
    const kind = region.effect || null;

    if (kind === 'wind') {
      const c = this.time % 7;
      const g = c < 4 ? 0 : c < 4.4 ? (c - 4) / 0.4 : c < 6.4 ? 1 : (7 - c) / 0.6;
      this.gust = clamp(g, 0, 1) * blend;
    } else {
      this.gust = Math.max(0, this.gust - dt * 2);
    }
    if (kind === 'blizzard') {
      const c = this.time % 13;
      const f = c < 5 ? 0 : c < 6.5 ? (c - 5) / 1.5 : c < 10.5 ? 1 : (13 - c) / 2.5;
      this.fog = clamp(f, 0, 1) * blend;
    } else {
      this.fog = Math.max(0, this.fog - dt);
    }

    const gusting = this.gust > 0.5;
    const storming = this.fog > 0.3;
    if (gusting && !this.wasGusting) this.events.push('gust');
    if (storming && !this.wasStorming) this.events.push('blizzard');
    this.wasGusting = gusting;
    this.wasStorming = storming;

    const specKey = kind === 'wind' ? 'dust' : kind;
    const spec = SPECS[specKey];
    let target = 0;
    if (spec) {
      const level = kind === 'wind' ? this.gust : kind === 'blizzard' ? 0.35 + 0.65 * this.fog : 1;
      target = Math.round(spec.count * level * blend);
    }
    // Fade in gradually rather than popping in.
    let budget = Math.ceil((spec ? spec.count : 0) * dt * 2.5);
    while (spec && this.parts.length < target && budget-- > 0) this.parts.push(this.spawn(spec, specKey));

    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      p.x += (p.vx - speed * p.depth) * dt + Math.sin(this.time * 2 + p.phase) * p.sway * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
      const gone = p.x < -60 || p.y > H + 10 || p.y < -40;
      if (gone || (p.kind !== specKey && Math.random() < dt * 3)) {
        // Recycle while the effect is active; otherwise let particles drain away.
        if (spec && p.kind === specKey && this.parts.length <= target) Object.assign(p, this.spawn(spec, specKey, true));
        else this.parts.splice(i, 1);
      }
    }
  }

  spawn(spec, kind, edge = false) {
    const fromRight = edge && (spec.drift < -100 || Math.random() < 0.5);
    return {
      kind,
      x: fromRight ? W + rand(0, 60) : rand(0, W + 200),
      y: fromRight ? rand(-20, H) : edge ? rand(-30, -5) : rand(-20, H * 0.8),
      vx: spec.drift * rand(0.7, 1.3),
      vy: rand(spec.fall[0], spec.fall[1]),
      size: rand(spec.size[0], spec.size[1]),
      color: spec.colors[Math.floor(Math.random() * spec.colors.length)],
      depth: rand(0.35, 0.8),
      sway: spec.sway * rand(0.5, 1),
      phase: rand(0, 6.28),
      rot: rand(0, 6.28),
      spin: rand(-3, 3),
      shape: spec.shape,
    };
  }

  draw(ctx) {
    for (const p of this.parts) {
      ctx.fillStyle = p.color;
      if (p.shape === 'dot') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'streak') {
        ctx.fillRect(p.x, p.y, p.size * 30, p.size);
      } else {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.6, p.size * 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    if (this.gust > 0.05) {
      // Long wind streaks.
      ctx.strokeStyle = `rgba(255,255,255,${0.25 * this.gust})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < 9; i++) {
        const y = 60 + ((i * 97) % 380);
        const x = W - (((this.time * 1400 + i * 211) % (W + 400)));
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 60, y - 6, x + 140, y);
      }
      ctx.stroke();
    }
    const fog = this.fog * this.fogScale;
    if (fog > 0.01) {
      // Whiteout: the path far ahead disappears, the area near the runner stays readable.
      const g = ctx.createLinearGradient(520, 0, W, 0);
      g.addColorStop(0, 'rgba(236,243,250,0)');
      g.addColorStop(0.55, `rgba(236,243,250,${0.75 * fog})`);
      g.addColorStop(1, `rgba(236,243,250,${0.92 * fog})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = `rgba(236,243,250,${0.18 * fog})`;
      ctx.fillRect(0, 0, W, H);
    }
  }
}
