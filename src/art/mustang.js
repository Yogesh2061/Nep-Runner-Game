// Mustang: wind-carved red cliffs dotted with sky caves, painted chortens, a high desert sky.
import { W, H, GROUND_Y, hash, clamp } from '../util.js';
import { tiles, drawSnowRange, drawFlutedRidge, drawSun, drawChorten, ridgePath, ridgeY, drawChasm } from './common.js';

export const palette = {
  sky: ['#3f86d4', '#86bdea', '#d6eaf6'],
  snowRock: '#9a8f96',
  snow: '#ffffff',
  cliffFar: '#cf9a70',
  cliff: '#b8603f',
  ground: '#c9a27a',
  groundDark: '#a8825e',
  scrub: '#8c8a4a',
};

export function far(ctx, off, pal) {
  drawSun(ctx, 820, 80, 24, '#ffffff', 'rgba(255,255,255,0.5)');
  drawSnowRange(ctx, off * 0.3, 235, 135, pal.snowRock, pal.snow, 81, 1 / 160, 0.5);
  drawFlutedRidge(ctx, off * 0.7, 330, 95, pal.cliffFar, 83, 1 / 210, 10);
}

export function mid(ctx, off, pal) {
  // Main cliff wall with rows of man-made sky caves.
  const base = 420;
  const amp = 150;
  drawFlutedRidge(ctx, off, base, amp, pal.cliff, 89, 1 / 300, 16);
  ctx.save();
  ridgePath(ctx, off, base, amp, 89, 1 / 300);
  ctx.clip();
  ctx.fillStyle = '#4a2015';
  tiles(off, 46, (k, sx) => {
    if (hash(k * 3.1) < 0.45) return;
    const cx = sx + hash(k * 1.7) * 30;
    const face = ridgeY(off, cx, base, amp, 89, 1 / 300);
    const rows = 1 + Math.floor(hash(k * 5.3) * 3);
    for (let r = 0; r < rows; r++) {
      const cy = face + 22 + r * 20 + hash(k * 7 + r) * 10;
      if (cy > GROUND_Y - 40) break;
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy + 6);
      ctx.lineTo(cx - 4, cy);
      ctx.arc(cx, cy, 4, Math.PI, 0);
      ctx.lineTo(cx + 4, cy + 6);
      ctx.closePath();
      ctx.fill();
    }
  });
  ctx.restore();
  // Whitewashed village houses and chortens at the foot of the cliffs.
  tiles(off, 600, (k, sx) => {
    const x = sx + 60 + hash(k * 2.7) * 400;
    if (hash(k * 4.9) < 0.5) {
      drawChorten(ctx, x, GROUND_Y - 4, 1.1);
      drawChorten(ctx, x + 50, GROUND_Y - 4, 0.9);
    } else {
      drawHouse(ctx, x, GROUND_Y - 4, k);
    }
  });
}

export function near(ctx, off, pal) {
  ctx.fillStyle = pal.ground;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = pal.groundDark;
  ctx.fillRect(0, GROUND_Y, W, 3);
  tiles(off, 31, (k, sx) => {
    ctx.fillStyle = 'rgba(110,80,50,0.35)';
    ctx.beginPath();
    ctx.ellipse(sx + hash(k) * 25, GROUND_Y + 10 + hash(k * 2.2) * 70, 3 + hash(k * 3) * 3, 2, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  tiles(off, 140, (k, sx) => {
    if (hash(k * 6.1) < 0.5) return;
    ctx.fillStyle = pal.scrub;
    ctx.beginPath();
    ctx.ellipse(sx + 40, GROUND_Y + 50 + hash(k) * 25, 14, 7, 0, Math.PI, 0);
    ctx.fill();
  });
}

function drawHouse(ctx, x, by, k) {
  const w = 70;
  const h = 34;
  ctx.fillStyle = '#efe8da';
  ctx.fillRect(x, by - h, w, h);
  ctx.fillStyle = '#9a3a2a';
  ctx.fillRect(x, by - h, w, 4);
  // Firewood stacked on the flat roof.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(x + 4, by - h - 7, w - 8, 7);
  ctx.fillStyle = '#2b2b2b';
  ctx.fillRect(x + 12, by - 22, 9, 10);
  ctx.fillRect(x + 46, by - 22, 9, 10);
  ctx.fillStyle = '#3a2a1e';
  ctx.fillRect(x + 28, by - 18, 12, 18);
  if (hash(k * 8.8) > 0.4) {
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + w - 6, by - h - 7);
    ctx.lineTo(x + w - 6, by - h - 28);
    ctx.stroke();
    ctx.fillStyle = '#d63031';
    ctx.fillRect(x + w - 6, by - h - 28, 10, 7);
  }
}

// ---------- Obstacles ----------

function boulderPath(ctx, x, y, w, h, seed) {
  ctx.beginPath();
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = Math.PI + (i / (n - 1)) * Math.PI;
    const r = 0.85 + hash(seed + i) * 0.15;
    const px = x + w / 2 + Math.cos(a) * (w / 2) * r;
    const py = y + h + Math.sin(a) * h * r;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.closePath();
}

// A big boulder on the trail: jump.
export function drawBoulder(ctx, x, y, w, h) {
  boulderPath(ctx, x, y, w, h, 3);
  ctx.fillStyle = '#9a6a4f';
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.65, y + h * 0.65, w * 0.3, h * 0.25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.35, y + h * 0.35, w * 0.15, h * 0.1, -0.4, 0, Math.PI * 2);
  ctx.fill();
}

// Rockfall: a rock tumbling down from the cliffs. Its shadow on the trail warns where it will land.
export function drawFallingRock(ctx, x, y, w, h, t) {
  const height = GROUND_Y - (y + h);
  if (height > 2) {
    const a = clamp(1 - height / 500, 0.15, 0.5);
    ctx.fillStyle = `rgba(0,0,0,${a})`;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, GROUND_Y + 2, w / 2 * (0.5 + a), 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,120,90,0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (const dx of [0.3, 0.7]) {
      ctx.moveTo(x + w * dx, y - 10);
      ctx.lineTo(x + w * dx + 8, y - 50);
    }
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(height > 2 ? t * 4 : 0);
  boulderPath(ctx, -w / 2, -h / 2, w, h, 11);
  ctx.fillStyle = '#8f5a40';
  ctx.fill();
  ctx.restore();
}

export function rockfallY(x) {
  return -clamp((x - 650) * 1.4, 0, 560);
}

// A dry ravine cutting the trail: jump.
export function drawRavine(ctx, x, y, w) {
  drawChasm(ctx, x, w, '#6b3424', '#2a120b', '#8e4a33');
}

// An overhanging slab of dark rock at head height: slide under.
export function drawLedge(ctx, x, y, w, h, t) {
  const by = y + h;
  ctx.fillStyle = '#5e3a2c';
  ctx.beginPath();
  ctx.moveTo(x - 30, 0);
  ctx.lineTo(x + w + 30, 0);
  ctx.lineTo(x + w + 6, by - 40);
  ctx.lineTo(x + w - 4, by - 6);
  ctx.lineTo(x + w * 0.65, by);
  ctx.lineTo(x + w * 0.35, by - 4);
  ctx.lineTo(x + 4, by - 2);
  ctx.lineTo(x - 8, by - 36);
  ctx.closePath();
  ctx.fill();
  // Lit edges and strata so it stands out against the red cliffs.
  ctx.strokeStyle = '#d9a06b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 8, by - 36);
  ctx.lineTo(x + 4, by - 2);
  ctx.lineTo(x + w * 0.35, by - 4);
  ctx.lineTo(x + w * 0.65, by);
  ctx.lineTo(x + w - 4, by - 6);
  ctx.lineTo(x + w + 6, by - 40);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,220,180,0.12)';
  for (let i = 1; i < 6; i++) ctx.fillRect(x - 20, (by - 30) * (i / 6), w + 40, 4);
  // Trickle of dust falling off the edge.
  ctx.fillStyle = 'rgba(214,170,120,0.8)';
  for (let i = 0; i < 4; i++) {
    const fy = by + ((t * 60 + i * 13) % 40);
    ctx.fillRect(x + w * 0.65 + i * 3 - 4, fy, 2, 2);
  }
}
