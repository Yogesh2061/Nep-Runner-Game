// Kathmandu: Swayambhu stupa on its hill, crowded concrete streets, tangled power lines.
import { W, H, GROUND_Y, hash } from '../util.js';
import {
  tiles, drawSnowRange, drawRidge, drawSun, shade, roundRect, drawPrayerFlags, drawWheel,
} from './common.js';

export const palette = {
  sky: ['#7fb8e0', '#bfe0ef', '#f4e2bf'],
  snowRock: '#a9bccf',
  snow: '#f4f8fb',
  hillFar: '#93ab8f',
  hill: '#6f9170',
  hillNear: '#5f8262',
  buildings: ['#c96f4a', '#e3b778', '#8fa9b8', '#d98b6a', '#b5c99a', '#e9e2d0', '#c9a27e'],
  window: '#3b3f4a',
  lit: '#ffd98a',
  sidewalk: '#b9b3a6',
  curb: '#8c867a',
  road: '#55585e',
  lane: '#e8e4d8',
};

// ---------- Layers ----------

export function far(ctx, off, pal, t) {
  drawSun(ctx, 780, 105, 30, '#fff6dc', 'rgba(255,240,200,0.55)');
  drawSnowRange(ctx, off * 0.35, 255, 140, pal.snowRock, pal.snow, 3);
  // Valley haze softens the Himalaya behind the hills.
  ctx.fillStyle = 'rgba(244,226,191,0.35)';
  ctx.fillRect(0, 175, W, 150);
  drawRidge(ctx, off * 0.7, 325, 60, pal.hillFar, 11, 1 / 160);
  tiles(off, 1100, (k, sx) => {
    // Always one on the first tile, so the landmark greets the player at the start.
    if (k !== 0 && hash(k * 3.7 + 1) < 0.15) return;
    const cx = sx + 280 + hash(k * 5.1) * 540;
    ctx.fillStyle = pal.hill;
    ctx.beginPath();
    ctx.ellipse(cx, 335, 190, 85, 0, 0, Math.PI * 2);
    ctx.fill();
    drawStupa(ctx, cx, 254, 0.8, t);
  });
  drawRidge(ctx, off, 350, 35, pal.hillNear, 19, 1 / 120);
}

export function mid(ctx, off, pal, t) {
  tiles(off, 250, (k, sx) => {
    let x = sx + hash(k * 0.7) * 8;
    for (let j = 0; j < 2; j++) {
      const seed = k * 2 + j;
      const w = 90 + hash(seed * 1.3) * 25;
      const h = 95 + hash(seed * 2.9) * 85;
      const col = pal.buildings[Math.floor(hash(seed * 4.1) * pal.buildings.length)];
      drawBuilding(ctx, x, w, h, col, pal, seed);
      x += w + 6 + hash(seed * 5.3) * 14;
    }
  });
  tiles(off, 260, (k, sx) => drawPoleAndWires(ctx, sx + 30, 260, k));
}

export function near(ctx, off, pal) {
  ctx.fillStyle = pal.sidewalk;
  ctx.fillRect(0, GROUND_Y, W, 14);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  tiles(off, 48, (k, sx) => ctx.fillRect(sx, GROUND_Y, 2, 14));
  ctx.fillStyle = pal.curb;
  ctx.fillRect(0, GROUND_Y + 14, W, 5);
  ctx.fillStyle = pal.road;
  ctx.fillRect(0, GROUND_Y + 19, W, H - GROUND_Y - 19);
  ctx.fillStyle = pal.lane;
  tiles(off, 110, (k, sx) => ctx.fillRect(sx, GROUND_Y + 54, 55, 5));
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  tiles(off, 70, (k, sx) => ctx.fillRect(sx + hash(k) * 60, GROUND_Y + 26 + hash(k * 2.1) * 60, 4, 2));
}

// ---------- Scenery pieces ----------

export function drawStupa(ctx, cx, by, s, t) {
  const domeR = 46 * s;
  const domeTop = by - 8 * s - domeR;
  const harmikaTop = domeTop - 22 * s;
  const spireTop = harmikaTop - 58 * s;

  drawPrayerFlags(ctx, cx, spireTop + 20 * s, cx - 150 * s, by + 18 * s, 12 * s, 9, t, s);
  drawPrayerFlags(ctx, cx, spireTop + 20 * s, cx + 150 * s, by + 18 * s, 12 * s, 9, t, s);

  ctx.fillStyle = '#e8e2d2';
  ctx.fillRect(cx - 58 * s, by - 8 * s, 116 * s, 10 * s);
  ctx.fillStyle = '#f7f4ec';
  ctx.beginPath();
  ctx.arc(cx, by - 8 * s, domeR, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.07)';
  ctx.beginPath();
  ctx.moveTo(cx, by - 8 * s);
  ctx.arc(cx, by - 8 * s, domeR, -Math.PI / 2, 0);
  ctx.closePath();
  ctx.fill();

  // Harmika with the Buddha's eyes.
  ctx.fillStyle = '#e0aa3e';
  ctx.fillRect(cx - 15 * s, harmikaTop, 30 * s, 22 * s);
  ctx.fillStyle = '#1d2b53';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + side * 7 * s, harmikaTop + 10 * s, 4 * s, 1.8 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillRect(cx - 1 * s, harmikaTop + 13 * s, 2 * s, 5 * s);

  // Gilded spire with 13 rings, and the canopy on top.
  ctx.fillStyle = '#d99a2b';
  ctx.beginPath();
  ctx.moveTo(cx - 13 * s, harmikaTop);
  ctx.lineTo(cx - 4 * s, spireTop);
  ctx.lineTo(cx + 4 * s, spireTop);
  ctx.lineTo(cx + 13 * s, harmikaTop);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,70,10,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 1; i < 13; i++) {
    const f = i / 13;
    const y = harmikaTop - f * 58 * s;
    const half = (13 - 9 * f) * s;
    ctx.moveTo(cx - half, y);
    ctx.lineTo(cx + half, y);
  }
  ctx.stroke();
  ctx.fillStyle = '#e0aa3e';
  ctx.beginPath();
  ctx.moveTo(cx - 11 * s, spireTop);
  ctx.lineTo(cx, spireTop - 12 * s);
  ctx.lineTo(cx + 11 * s, spireTop);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - 1.5 * s, spireTop - 21 * s, 3 * s, 10 * s);
}

function drawBuilding(ctx, x, w, h, col, pal, seed) {
  const top = GROUND_Y - h;
  ctx.fillStyle = col;
  ctx.fillRect(x, top, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  ctx.fillRect(x + w - 10, top, 10, h);
  ctx.fillStyle = shade(col, -0.3);
  ctx.fillRect(x - 3, top - 4, w + 6, 6);

  const cols = w > 105 ? 3 : 2;
  const cw = (w - 16) / cols;
  for (let f = 0; ; f++) {
    const wy = top + 12 + f * 34;
    if (wy + 18 > GROUND_Y - 46) break;
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(x, wy + 25, w, 2);
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = hash(seed * 7 + f * 3 + c) > 0.82 ? pal.lit : pal.window;
      ctx.fillRect(x + 8 + c * cw + (cw - 14) / 2, wy, 14, 18);
    }
  }

  // Shop sign and rolling shutter at street level.
  const signCols = ['#d63031', '#0984e3', '#00b894', '#fdcb6e', '#6c5ce7'];
  ctx.fillStyle = signCols[Math.floor(hash(seed * 6.6) * signCols.length)];
  ctx.fillRect(x + 6, GROUND_Y - 42, w - 12, 11);
  ctx.fillStyle = shade(col, -0.45);
  ctx.fillRect(x + 10, GROUND_Y - 28, w - 20, 28);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  for (let y = GROUND_Y - 25; y < GROUND_Y; y += 4) ctx.fillRect(x + 10, y, w - 20, 1);

  // Black rooftop water tank, a Kathmandu skyline staple.
  if (hash(seed * 9.7) > 0.35) {
    const tx = x + 12 + hash(seed * 3.3) * (w - 40);
    ctx.fillStyle = '#1e1e22';
    ctx.fillRect(tx, top - 20, 20, 17);
    ctx.beginPath();
    ctx.ellipse(tx + 10, top - 20, 10, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rebar sticking out of an unfinished top floor.
  if (hash(seed * 11.1) > 0.6) {
    ctx.strokeStyle = '#5a4a3a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const rx = x + 6 + (i * (w - 12)) / 3;
      ctx.moveTo(rx, top - 4);
      ctx.lineTo(rx, top - 16);
    }
    ctx.stroke();
  }
}

function drawPoleAndWires(ctx, px, span, k) {
  const poleTop = GROUND_Y - 205;
  ctx.fillStyle = '#4a4a4f';
  ctx.fillRect(px - 3, poleTop, 6, 205);
  ctx.fillRect(px - 15, poleTop + 8, 30, 3);
  if (hash(k * 23) > 0.65) {
    ctx.fillStyle = '#6b7178';
    ctx.fillRect(px + 4, poleTop + 52, 16, 22);
  }
  ctx.strokeStyle = 'rgba(25,25,30,0.85)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const y = poleTop + 6 + i * 6;
    const sag = 14 + hash(k * 13 + i) * 34;
    ctx.moveTo(px, y);
    ctx.quadraticCurveTo(px + span / 2, y + sag * 2, px + span, y);
  }
  // Tangles of spare cable coiled on the pole.
  for (let j = 0; j < 4; j++) {
    if (hash(k * 17 + j) < 0.35) continue;
    const ex = px + (hash(k * 19 + j) - 0.5) * 24;
    const ey = poleTop + 22 + j * 11;
    const rx = 8 + hash(k * 29 + j) * 9;
    ctx.moveTo(ex + rx, ey);
    ctx.ellipse(ex, ey, rx, 5 + j, hash(k * 31 + j) * Math.PI, 0, Math.PI * 2);
  }
  ctx.stroke();
}

// ---------- Obstacles ----------
// Each draw function gets the obstacle's box: top-left (x, y), size (w, h), and time t.

// Green electric tempo (three-wheeler), driving towards the runner.
export function drawTempo(ctx, x, y, w, h, t) {
  const wob = Math.sin(t * 30) * 0.6;
  ctx.save();
  ctx.translate(0, wob);
  ctx.fillStyle = '#2f8f46';
  roundRect(ctx, x + 4, y + 14, w - 8, h - 28, 8);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 6, y + h - 14);
  ctx.lineTo(x, y + h - 22);
  ctx.lineTo(x, y + 30);
  ctx.lineTo(x + 14, y + 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f1f1ea';
  roundRect(ctx, x + 8, y + 3, w - 14, 13, 5);
  ctx.fill();
  ctx.fillStyle = '#a9d6ef';
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 31);
  ctx.lineTo(x + 16, y + 18);
  ctx.lineTo(x + 30, y + 18);
  ctx.lineTo(x + 30, y + 31);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 3; i++) ctx.fillRect(x + 38 + i * 22, y + 19, 16, 12);
  ctx.fillStyle = '#f4d03f';
  ctx.fillRect(x + 4, y + 36, w - 8, 4);
  ctx.fillStyle = '#fff6b0';
  ctx.beginPath();
  ctx.arc(x + 4, y + 42, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#333';
  ctx.fillRect(x + w - 8, y + 20, 4, h - 36);
  ctx.restore();
  drawWheel(ctx, x + 22, y + h - 11, 11, t);
  drawWheel(ctx, x + w - 24, y + h - 11, 11, t);
}

// A street dog, standing in the way and wagging its tail.
export function drawDog(ctx, x, y, w, h, t) {
  const body = '#b07a45';
  const dark = '#8a5a30';
  ctx.lineCap = 'round';
  ctx.strokeStyle = dark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  [12, 20, 40, 48].forEach((lx, i) => {
    const sway = Math.sin(t * 8 + i * 1.6) * 1.5;
    ctx.moveTo(x + lx, y + 22);
    ctx.lineTo(x + lx + sway, y + h - 2);
  });
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 50, y + 16);
  ctx.quadraticCurveTo(x + 58, y + 14, x + 57, y + 3 + Math.sin(t * 14) * 4);
  ctx.stroke();
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(x + 31, y + 19, 22, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 11, y + 11, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 3, y + 14, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(x + 9, y + 3);
  ctx.lineTo(x + 18, y + 4);
  ctx.lineTo(x + 14, y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(x - 2, y + 13, 2, 0, Math.PI * 2);
  ctx.arc(x + 8, y + 9, 1.4, 0, Math.PI * 2);
  ctx.fill();
}

// A clump of fallen power lines hanging at head height: slide under it.
export function drawWires(ctx, x, y, w, h, t) {
  const sway = Math.sin(t * 2) * 3;
  const cx = x + w / 2 + sway;
  const by = y + h;
  ctx.strokeStyle = '#1d1d22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 7; i++) {
    const sx = x - 40 + (i * (w + 80)) / 6;
    ctx.moveTo(sx, 0);
    ctx.quadraticCurveTo(sx + (cx - sx) * 0.3, y + 20, cx + (i - 3) * 4, by - 40);
  }
  ctx.stroke();
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i < 14; i++) {
    const ex = cx + (hash(i * 3.1) - 0.5) * w * 0.8;
    const ey = by - 72 + hash(i * 5.7) * 48;
    const rx = 8 + hash(i * 2.2) * 14;
    const ry = 5 + hash(i * 9.1) * 9;
    ctx.moveTo(ex + rx, ey);
    ctx.ellipse(ex, ey, rx, ry, hash(i * 7.3) * Math.PI, 0, Math.PI * 2);
  }
  ctx.moveTo(cx - 10, by - 30);
  ctx.lineTo(cx - 12, by - 16);
  ctx.moveTo(cx + 10, by - 30);
  ctx.lineTo(cx + 12, by - 16);
  ctx.stroke();
  ctx.fillStyle = '#f1c40f';
  roundRect(ctx, cx - 26, by - 18, 52, 18, 3);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DUCK!', cx, by - 8.5);
}

// A pothole in the pavement: jump over it.
export function drawPothole(ctx, x, y, w) {
  const cx = x + w / 2;
  ctx.fillStyle = '#2a2623';
  ctx.beginPath();
  ctx.ellipse(cx, GROUND_Y + 8, w / 2, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6d7f88';
  ctx.beginPath();
  ctx.ellipse(cx + 4, GROUND_Y + 10, w / 2 - 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(cx - 6, GROUND_Y + 9, 8, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9b958a';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + side * (w / 2 - 2), GROUND_Y);
    ctx.lineTo(cx + side * (w / 2 + 8), GROUND_Y - 4);
    ctx.lineTo(cx + side * (w / 2 + 12), GROUND_Y + 1);
    ctx.closePath();
    ctx.fill();
  }
}
