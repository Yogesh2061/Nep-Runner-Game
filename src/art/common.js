// Shared drawing helpers for the procedural, flat-vector scenery.
import { W, H, GROUND_Y, hash, noise1d } from '../util.js';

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

// Height of a ridge line at screen x (same formula the ridge drawing uses).
export function ridgeY(offset, x, baseY, amp, seed, freq) {
  const p = (x + offset) * freq;
  const n = noise1d(p, seed) * 0.65 + noise1d(p * 2.7, seed + 7) * 0.35;
  return baseY - n * amp;
}

export function ridgePath(ctx, offset, baseY, amp, seed, freq, step = 6) {
  ctx.beginPath();
  ctx.moveTo(-step, H);
  for (let x = -step; x <= W + step; x += step) {
    ctx.lineTo(x, ridgeY(offset, x, baseY, amp, seed, freq));
  }
  ctx.lineTo(W + step, H);
  ctx.closePath();
}

// Ridge with vertical erosion flutes (Mustang-style cliffs).
export function drawFlutedRidge(ctx, offset, baseY, amp, color, seed, freq, fluteW = 14) {
  ctx.save();
  ridgePath(ctx, offset, baseY, amp, seed, freq, 6);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.clip();
  tiles(offset, fluteW, (k, sx) => {
    ctx.fillStyle = hash(k * 1.9) > 0.5 ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.07)';
    ctx.fillRect(sx, baseY - amp, fluteW * (0.4 + hash(k) * 0.5), H);
  });
  ctx.restore();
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

// Strings of prayer flags hanging down into a box from above: a HIGH obstacle (slide under).
export function drawLowFlags(ctx, x, y, w, h, t) {
  for (let i = 0; i < 3; i++) {
    const low = y + h - 16 - (2 - i) * 24;
    const x1 = x - 90 - i * 20;
    const x2 = x + w + 90 + i * 20;
    const y1 = y - 40 + i * 10;
    drawPrayerFlags(ctx, x1, y1, x2, y1, low - y1, 13, t + i, 1.5);
  }
}

// Painted chorten (stupa-shaped shrine) as seen in Mustang and the Khumbu.
export function drawChorten(ctx, cx, by, s, stripes = true) {
  ctx.fillStyle = '#f2ede3';
  ctx.fillRect(cx - 22 * s, by - 18 * s, 44 * s, 18 * s);
  if (stripes) {
    const cols = ['#b5402f', '#6b6f78', '#f2ede3'];
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = cols[i % 3];
      ctx.fillRect(cx - 22 * s + i * 7.3 * s, by - 18 * s, 7.3 * s, 18 * s);
    }
  }
  ctx.fillStyle = '#e8e1d3';
  ctx.fillRect(cx - 16 * s, by - 26 * s, 32 * s, 8 * s);
  ctx.beginPath();
  ctx.ellipse(cx, by - 26 * s, 12 * s, 11 * s, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#b5402f';
  ctx.fillRect(cx - 5 * s, by - 44 * s, 10 * s, 7 * s);
  ctx.fillStyle = '#d9a63a';
  ctx.beginPath();
  ctx.moveTo(cx - 4 * s, by - 44 * s);
  ctx.lineTo(cx, by - 58 * s);
  ctx.lineTo(cx + 4 * s, by - 44 * s);
  ctx.closePath();
  ctx.fill();
}

// Side view of a wooden boat (Pokhara's painted doonga). Box is the hull's bounding box.
export function drawBoatHull(ctx, x, y, w, h, color, stripe = '#f1c40f') {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + w * 0.12, y + h, x + w * 0.35, y + h);
  ctx.lineTo(x + w * 0.65, y + h);
  ctx.quadraticCurveTo(x + w * 0.88, y + h, x + w, y);
  ctx.lineTo(x + w * 0.88, y + h * 0.25);
  ctx.lineTo(x + w * 0.12, y + h * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = stripe;
  ctx.fillRect(x + w * 0.14, y + h * 0.38, w * 0.72, Math.max(1, h * 0.13));
}

// A dark chasm cut through the running surface (GAP obstacles: crevasses, ravines, bridge gaps).
export function drawChasm(ctx, x, w, top, deep, wall) {
  const g = ctx.createLinearGradient(0, GROUND_Y, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(1, deep);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, GROUND_Y);
  ctx.lineTo(x + w, GROUND_Y);
  ctx.lineTo(x + w - 10, H);
  ctx.lineTo(x + 10, H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = wall;
  ctx.beginPath();
  ctx.moveTo(x, GROUND_Y);
  ctx.lineTo(x + 8, GROUND_Y);
  ctx.lineTo(x + 16, H);
  ctx.lineTo(x + 10, H);
  ctx.closePath();
  ctx.fill();
}

// Simple human figure for NPC obstacles (monks, porters, cyclists). Faces left unless dir = 1.
export function drawWalker(ctx, x, by, t, opts) {
  const { body, skin = '#c68a5b', legs = body, head = skin, dir = -1, stride = 1, hat = null } = opts;
  const p = t * 7 * stride;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const hipY = by - 30;
  const sh = [x + dir * 3, by - 52];
  for (const o of [Math.PI, 0]) {
    const a = Math.sin(p + o) * 0.5 * stride;
    ctx.strokeStyle = legs;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x, hipY);
    ctx.lineTo(x + Math.sin(a) * 30 * dir * -1, by - 1);
    ctx.stroke();
  }
  ctx.strokeStyle = body;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(x, hipY);
  ctx.lineTo(sh[0], sh[1]);
  ctx.stroke();
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.arc(sh[0] + dir * 3, sh[1] - 10, 7.5, 0, Math.PI * 2);
  ctx.fill();
  if (hat) {
    ctx.fillStyle = hat;
    ctx.beginPath();
    ctx.arc(sh[0] + dir * 3, sh[1] - 12, 8, Math.PI, 0);
    ctx.fill();
  }
  ctx.fillStyle = '#1b1b1b';
  ctx.beginPath();
  ctx.arc(sh[0] + dir * 7, sh[1] - 11, 1.2, 0, Math.PI * 2);
  ctx.fill();
}
