// Shared drawing helpers for the procedural, flat-vector scenery.
import { W, H, GROUND_Y, noise1d } from '../util.js';

// Calls fn(k, screenX) for every tile of width tileW that is visible at this scroll offset.
// k is a stable tile index, so hash(k) gives the same scenery every time the tile appears.
export function tiles(offset, tileW, fn) {
  const first = Math.floor(offset / tileW) - 1;
  const last = Math.floor((offset + W) / tileW) + 1;
  for (let k = first; k <= last; k++) fn(k, k * tileW - offset);
}

export function drawSky(ctx, colors) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

export function drawSun(ctx, x, y, r, color, glow) {
  const g = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 3);
  g.addColorStop(0, glow);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ridgePath(ctx, offset, baseY, amp, seed, freq, step) {
  ctx.beginPath();
  ctx.moveTo(-step, H);
  for (let x = -step; x <= W + step; x += step) {
    const p = (x + offset) * freq;
    const n = noise1d(p, seed) * 0.65 + noise1d(p * 2.7, seed + 7) * 0.35;
    ctx.lineTo(x, baseY - n * amp);
  }
  ctx.lineTo(W + step, H);
  ctx.closePath();
}

// A rolling line of hills, filled down to the bottom of the screen.
export function drawRidge(ctx, offset, baseY, amp, color, seed, freq = 1 / 200) {
  ridgePath(ctx, offset, baseY, amp, seed, freq, 6);
  ctx.fillStyle = color;
  ctx.fill();
}

// A mountain range with snow on everything above the snow line.
export function drawSnowRange(ctx, offset, baseY, amp, rock, snow, seed, freq = 1 / 150, snowLine = 0.55) {
  ctx.save();
  ridgePath(ctx, offset, baseY, amp, seed, freq, 5);
  ctx.fillStyle = rock;
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = snow;
  ctx.beginPath();
  ctx.moveTo(-5, 0);
  for (let x = -5; x <= W + 10; x += 10) {
    ctx.lineTo(x, baseY - amp * snowLine + Math.sin((x + offset) * 0.09) * 6);
  }
  ctx.lineTo(W + 10, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Lighten (amt > 0) or darken (amt < 0) a #rrggbb colour.
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const target = amt < 0 ? 0 : 255;
  const p = Math.abs(amt);
  const ch = (v) => Math.round(v + (target - v) * p);
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const FLAG_COLORS = ['#2e6fd8', '#f5f5f0', '#d63031', '#27ae60', '#f1c40f'];

// A string of Tibetan-style prayer flags (blue, white, red, green, yellow).
export function drawPrayerFlags(ctx, x1, y1, x2, y2, sag, count, t, size = 1) {
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2 + sag * 2;
  ctx.strokeStyle = 'rgba(60,60,60,0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.stroke();
  for (let i = 1; i <= count; i++) {
    const s = i / (count + 1);
    const a = (1 - s) * (1 - s), b = 2 * (1 - s) * s, c = s * s;
    const bx = a * x1 + b * cx + c * x2;
    const by = a * y1 + b * cy + c * y2;
    const flutter = Math.sin(t * 6 + i) * 1.5 * size;
    ctx.fillStyle = FLAG_COLORS[i % FLAG_COLORS.length];
    ctx.fillRect(bx - 3 * size, by, 6 * size, 8 * size + flutter);
  }
}

export function drawWheel(ctx, x, y, r, t) {
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9aa0a6';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
  const a = -t * 14;
  ctx.strokeStyle = '#555';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45);
  ctx.lineTo(x - Math.cos(a) * r * 0.45, y - Math.sin(a) * r * 0.45);
  ctx.stroke();
}
