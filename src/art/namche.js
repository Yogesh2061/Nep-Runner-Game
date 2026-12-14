// Namche Bazaar: the Sherpa capital. Stone houses with bright roofs stacked up a horseshoe slope under giant peaks.
import { W, H, GROUND_Y, hash } from '../util.js';
import {
  tiles, drawSnowRange, drawRidge, ridgeY, drawSun, drawPrayerFlags, drawChasm, drawWalker,
} from './common.js';

export const palette = {
  sky: ['#4f86c6', '#9cc0e6', '#e0ecf7'],
  snowRock: '#6f8299',
  snow: '#fafdff',
  rockNear: '#5d6b7c',
  slope: '#7d8a6e',
  wall: '#ece7dc',
  roofs: ['#2f7d6d', '#3466a8', '#b03a2e', '#2f8f4e', '#2b5f9e'],
  stone: '#8d8a84',
  stoneDark: '#6f6c66',
  snowPatch: '#f2f6fa',
};

const SLOPE = { base: 440, amp: 170, seed: 97, freq: 1 / 520 };

export function far(ctx, off, pal) {
  drawSun(ctx, 150, 90, 24, '#ffffff', 'rgba(255,255,255,0.45)');
  drawSnowRange(ctx, off * 0.3, 300, 230, pal.snowRock, pal.snow, 91, 1 / 230, 0.38);
  drawSnowRange(ctx, off * 0.6, 330, 120, pal.rockNear, pal.snow, 93, 1 / 160, 0.62);
}

export function mid(ctx, off, pal, t) {
  drawRidge(ctx, off, SLOPE.base, SLOPE.amp, pal.slope, SLOPE.seed, SLOPE.freq);
  // Terraces of houses following the hillside.
  tiles(off, 44, (k, sx) => {
    const x = sx + hash(k * 1.3) * 8;
    const surface = ridgeY(off, x + 15, SLOPE.base, SLOPE.amp, SLOPE.seed, SLOPE.freq);
    for (let r = 0; r < 4; r++) {
      if (hash(k * 5 + r) < 0.3) continue;
      const by = surface + 26 + r * 30;
      if (by > GROUND_Y - 6) break;
      drawHouse(ctx, x, by, pal.roofs[Math.floor(hash(k * 7 + r) * pal.roofs.length)], pal);
    }
  });
  tiles(off, 400, (k, sx) => {
    if (hash(k * 3.9) < 0.5) return;
    const x1 = sx + 40;
    const y1 = ridgeY(off, x1, SLOPE.base, SLOPE.amp, SLOPE.seed, SLOPE.freq) + 20;
    drawPrayerFlags(ctx, x1, y1, x1 + 160, y1 + 30, 10, 12, t + k);
  });
}

export function near(ctx, off, pal) {
  ctx.fillStyle = pal.stone;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.strokeStyle = pal.stoneDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y + 1);
  ctx.lineTo(W, GROUND_Y + 1);
  for (let r = 0; r < 4; r++) {
    const y = GROUND_Y + 2 + r * 22;
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    tiles(off + r * 23, 46, (k, sx) => {
      ctx.moveTo(sx, y);
      ctx.lineTo(sx + 4, y + 22);
    });
  }
  ctx.stroke();
  ctx.fillStyle = pal.snowPatch;
  tiles(off, 210, (k, sx) => {
    if (hash(k * 2.6) < 0.4) return;
    ctx.beginPath();
    ctx.ellipse(sx + 60, GROUND_Y + 60 + hash(k) * 20, 30 + hash(k * 3) * 30, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawHouse(ctx, x, by, roof, pal) {
  ctx.fillStyle = pal.wall;
  ctx.fillRect(x, by - 18, 30, 18);
  ctx.fillStyle = roof;
  ctx.fillRect(x - 3, by - 23, 36, 6);
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(x + 5, by - 12, 5, 5);
  ctx.fillRect(x + 19, by - 12, 5, 5);
}

// ---------- Obstacles ----------

// Shaggy yak with a bell: jump.
export function drawYak(ctx, x, y, w, h, t) {
  const fur = '#2f2622';
  const furLight = '#4a3d36';
  ctx.fillStyle = fur;
  for (const lx of [x + 26, x + 38, x + 66, x + 78]) ctx.fillRect(lx, y + 36, 9, h - 36);
  ctx.beginPath();
  ctx.ellipse(x + 56, y + 30, 38, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  // Shaggy skirt of fur.
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 34);
  for (let i = 0; i <= 8; i++) ctx.lineTo(x + 20 + i * 9, y + 50 + (i % 2) * 6);
  ctx.lineTo(x + 92, y + 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2ede3';
  ctx.beginPath();
  ctx.ellipse(x + 64, y + 14, 16, 8, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = furLight;
  ctx.beginPath();
  ctx.ellipse(x + 18, y + 30, 15, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8e0cc';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 20);
  ctx.quadraticCurveTo(x + 4, y + 14, x + 8, y + 4);
  ctx.moveTo(x + 24, y + 20);
  ctx.quadraticCurveTo(x + 32, y + 12, x + 26, y + 4);
  ctx.stroke();
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(x + 12, y + 40, 14, 3);
  ctx.fillStyle = '#d9a63a';
  ctx.beginPath();
  ctx.arc(x + 19, y + 47 + Math.sin(t * 6) * 1, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(x + 12, y + 28, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

// A porter carrying a huge doko basket uphill, walking slowly the same way: jump.
export function drawPorter(ctx, x, y, w, h, t) {
  const cx = x + w / 2;
  // Load: doko basket plus stacked boxes and a duffel.
  ctx.fillStyle = '#a07845';
  ctx.beginPath();
  ctx.moveTo(cx - 20, y + 16);
  ctx.lineTo(cx - 4, y + 16);
  ctx.lineTo(cx - 8, y + 56);
  ctx.lineTo(cx - 18, y + 56);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e67e22';
  ctx.fillRect(cx - 24, y + 2, 20, 14);
  ctx.fillStyle = '#3466a8';
  ctx.fillRect(cx - 22, y - 8, 16, 10);
  drawWalker(ctx, cx + 4, y + h, t, { body: '#5d4037', legs: '#3e2a20', dir: 1, stride: 0.55, hat: '#2d3436' });
  // Namlo strap over the forehead.
  ctx.strokeStyle = '#7a5a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 6, y + 18);
  ctx.lineTo(cx + 8, y + 14);
  ctx.stroke();
}

// A gap in a suspension bridge: jump.
export function drawBridgeGap(ctx, x, y, w, h, t) {
  drawChasm(ctx, x, w, '#4a5566', '#1a2030', '#6f6c66');
  // Broken planks and dangling cables.
  ctx.strokeStyle = '#555';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const sway = Math.sin(t * 2) * 3;
  ctx.moveTo(x + 4, GROUND_Y - 30);
  ctx.quadraticCurveTo(x + 16, GROUND_Y + 10, x + 14 + sway, GROUND_Y + 40);
  ctx.moveTo(x + w - 4, GROUND_Y - 30);
  ctx.quadraticCurveTo(x + w - 16, GROUND_Y + 10, x + w - 14 - sway, GROUND_Y + 34);
  ctx.stroke();
  ctx.fillStyle = '#7a5a3a';
  ctx.save();
  ctx.translate(x + 14 + sway, GROUND_Y + 40);
  ctx.rotate(1.2);
  ctx.fillRect(-12, -2, 24, 5);
  ctx.restore();
  ctx.fillStyle = '#6f6c66';
  ctx.fillRect(x - 4, GROUND_Y - 34, 4, 34);
  ctx.fillRect(x + w, GROUND_Y - 34, 4, 34);
}
