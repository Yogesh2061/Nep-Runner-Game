// Pokhara: Phewa lake, the fishtail peak of Machhapuchhre, paragliders over Sarangkot.
import { W, H, GROUND_Y, hash, clamp } from '../util.js';
import { tiles, drawSnowRange, drawRidge, drawSun, drawBoatHull, drawWheel, drawWalker } from './common.js';

export const palette = {
  sky: ['#4f9de0', '#9fd0f2', '#e4f3fb'],
  snowRock: '#8aa3bd',
  snow: '#ffffff',
  fish: '#7f97b3',
  hillFar: '#5f957a',
  treeline: '#2f6a4a',
  lake: '#3b82b5',
  lakeDeep: '#2c6896',
  path: '#d2bc8f',
  pathEdge: '#a8915f',
  grass: '#6aa955',
  grassDark: '#4f8c40',
};

const CANOPIES = ['#e74c3c', '#f1c40f', '#9b59b6', '#1abc9c', '#e67e22'];
const BOATS = ['#2e86de', '#e74c3c', '#27ae60', '#f39c12', '#8e44ad'];

export function far(ctx, off, pal, t) {
  drawSun(ctx, 830, 90, 28, '#fffbe8', 'rgba(255,250,220,0.5)');
  drawSnowRange(ctx, off * 0.3, 255, 110, pal.snowRock, pal.snow, 41, 1 / 170, 0.5);
  tiles(off * 0.55, 1500, (k, sx) => drawFishtail(ctx, sx + 750, 305, pal));
  drawRidge(ctx, off * 0.8, 340, 55, pal.hillFar, 43, 1 / 150);
  // Paragliders drifting over the ridge.
  for (let i = 0; i < 4; i++) {
    const px = ((i * 331 + t * 16 - off * 0.5) % 1300 + 1300) % 1300 - 160;
    const py = 70 + i * 40 + Math.sin(t * 0.7 + i * 2) * 10;
    drawParaglider(ctx, px, py, 0.5, CANOPIES[i], t);
  }
}

export function mid(ctx, off, pal, t) {
  // Far shore tree line.
  ctx.fillStyle = pal.treeline;
  ctx.fillRect(0, 372, W, 20);
  tiles(off, 34, (k, sx) => {
    ctx.beginPath();
    ctx.arc(sx + 17, 374 - hash(k) * 8, 15 + hash(k * 2.3) * 8, 0, Math.PI * 2);
    ctx.fill();
  });
  const g = ctx.createLinearGradient(0, 388, 0, GROUND_Y);
  g.addColorStop(0, pal.lake);
  g.addColorStop(1, pal.lakeDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 388, W, GROUND_Y - 388);
  // Shimmer.
  ctx.fillStyle = '#ffffff';
  tiles(off, 80, (k, sx) => {
    ctx.globalAlpha = 0.15 + 0.2 * (0.5 + 0.5 * Math.sin(t * 2 + k));
    ctx.fillRect(sx + hash(k) * 50, 396 + hash(k * 3.1) * 48, 18 + hash(k * 1.7) * 28, 2);
  });
  ctx.globalAlpha = 1;
  tiles(off, 1300, (k, sx) => {
    if (hash(k * 4.4) < 0.35) return;
    drawIslandTemple(ctx, sx + 350 + hash(k * 1.1) * 500, 412);
  });
  tiles(off, 330, (k, sx) => {
    if (hash(k * 7.7) < 0.4) return;
    const bx = sx + hash(k * 2.9) * 250;
    const by = 404 + hash(k * 3.9) * 30 + Math.sin(t * 1.5 + k) * 1.5;
    drawBoatHull(ctx, bx, by, 52, 11, BOATS[Math.floor(hash(k * 5.5) * BOATS.length)], '#fff');
    // Rower.
    ctx.fillStyle = '#333';
    ctx.fillRect(bx + 24, by - 10, 4, 10);
    ctx.beginPath();
    ctx.arc(bx + 26, by - 13, 3, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function near(ctx, off, pal) {
  ctx.fillStyle = pal.path;
  ctx.fillRect(0, GROUND_Y, W, 20);
  ctx.fillStyle = pal.pathEdge;
  ctx.fillRect(0, GROUND_Y, W, 3);
  ctx.fillStyle = 'rgba(90,70,40,0.25)';
  tiles(off, 37, (k, sx) => {
    ctx.beginPath();
    ctx.ellipse(sx + hash(k) * 30, GROUND_Y + 8 + hash(k * 1.3) * 9, 3, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = pal.grass;
  ctx.fillRect(0, GROUND_Y + 20, W, H - GROUND_Y - 20);
  ctx.fillStyle = pal.grassDark;
  tiles(off, 26, (k, sx) => {
    const gx = sx + hash(k * 2.7) * 20;
    const gy = GROUND_Y + 32 + hash(k * 4.1) * 50;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + 3, gy - 9);
    ctx.lineTo(gx + 6, gy);
    ctx.closePath();
    ctx.fill();
  });
}

function drawFishtail(ctx, cx, by, pal) {
  ctx.fillStyle = pal.fish;
  ctx.beginPath();
  ctx.moveTo(cx - 240, by);
  ctx.lineTo(cx - 120, by - 95);
  ctx.lineTo(cx - 40, by - 170);
  ctx.lineTo(cx - 8, by - 218);
  ctx.lineTo(cx + 6, by - 196);
  ctx.lineTo(cx + 24, by - 210);
  ctx.lineTo(cx + 72, by - 140);
  ctx.lineTo(cx + 150, by - 82);
  ctx.lineTo(cx + 250, by);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = pal.snow;
  ctx.beginPath();
  ctx.moveTo(cx - 75, by - 130);
  ctx.lineTo(cx - 40, by - 170);
  ctx.lineTo(cx - 8, by - 218);
  ctx.lineTo(cx + 6, by - 196);
  ctx.lineTo(cx + 24, by - 210);
  ctx.lineTo(cx + 72, by - 140);
  ctx.lineTo(cx + 55, by - 128);
  ctx.lineTo(cx + 34, by - 150);
  ctx.lineTo(cx + 14, by - 118);
  ctx.lineTo(cx - 8, by - 150);
  ctx.lineTo(cx - 36, by - 116);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(10,20,60,0.13)';
  ctx.beginPath();
  ctx.moveTo(cx - 8, by - 218);
  ctx.lineTo(cx + 6, by - 196);
  ctx.lineTo(cx + 24, by - 210);
  ctx.lineTo(cx + 72, by - 140);
  ctx.lineTo(cx + 150, by - 82);
  ctx.lineTo(cx + 250, by);
  ctx.lineTo(cx + 10, by);
  ctx.closePath();
  ctx.fill();
}

function drawIslandTemple(ctx, cx, wy) {
  ctx.fillStyle = '#3f7a4c';
  ctx.beginPath();
  ctx.ellipse(cx, wy, 46, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f6a3e';
  ctx.beginPath();
  ctx.arc(cx - 26, wy - 10, 11, 0, Math.PI * 2);
  ctx.arc(cx + 28, wy - 8, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4efe4';
  ctx.fillRect(cx - 9, wy - 16, 18, 12);
  ctx.fillStyle = '#7a3324';
  for (let i = 0; i < 2; i++) {
    const w = 30 - i * 10;
    const y = wy - 16 - i * 10;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, y);
    ctx.lineTo(cx - w / 4, y - 8);
    ctx.lineTo(cx + w / 4, y - 8);
    ctx.lineTo(cx + w / 2, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e0aa3e';
  ctx.fillRect(cx - 1, wy - 40, 2, 6);
}

function drawParaglider(ctx, x, y, s, color, t) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, 55 * s, 16 * s, 0, Math.PI, 0);
  ctx.ellipse(x, y, 55 * s, 7 * s, 0, 0, Math.PI, true);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = -2; i <= 2; i += 2) ctx.fillRect(x + i * 11 * s - 3 * s, y - 14 * s, 6 * s, 14 * s);
  const px = x + Math.sin(t * 1.3) * 3 * s;
  const py = y + 70 * s;
  ctx.strokeStyle = 'rgba(40,40,40,0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const lx of [-50, -25, 0, 25, 50]) {
    ctx.moveTo(x + lx * s, y);
    ctx.lineTo(px, py - 6 * s);
  }
  ctx.stroke();
  ctx.fillStyle = '#2d3436';
  ctx.fillRect(px - 5 * s, py - 6 * s, 10 * s, 12 * s);
  ctx.fillStyle = '#c68a5b';
  ctx.beginPath();
  ctx.arc(px, py - 10 * s, 4.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2d3436';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(px - 2 * s, py + 6 * s);
  ctx.lineTo(px - 6 * s, py + 20 * s);
  ctx.moveTo(px + 2 * s, py + 6 * s);
  ctx.lineTo(px + 3 * s, py + 20 * s);
  ctx.stroke();
}

// ---------- Obstacles ----------

// Painted boat pulled up on the lakeside path: jump.
export function drawBoat(ctx, x, y, w, h) {
  drawBoatHull(ctx, x, y + 4, w, h - 4, '#2e86de');
  ctx.fillStyle = '#e74c3c';
  ctx.fillRect(x + 2, y, 6, 8);
  ctx.fillRect(x + w - 8, y, 6, 8);
  // Oar resting across it.
  ctx.strokeStyle = '#8a5a30';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 20, y - 2);
  ctx.lineTo(x + w - 14, y + 8);
  ctx.stroke();
}

// A cyclist riding along the lakeside towards you (moves faster than the scenery): jump.
export function drawCyclist(ctx, x, y, w, h, t) {
  const wy = y + h - 13;
  drawWheel(ctx, x + 13, wy, 13, t * 2);
  drawWheel(ctx, x + w - 13, wy, 13, t * 2);
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 13, wy);
  ctx.lineTo(x + 24, wy - 18);
  ctx.lineTo(x + w - 20, wy - 18);
  ctx.lineTo(x + w - 13, wy);
  ctx.moveTo(x + 24, wy - 18);
  ctx.lineTo(x + 30, wy);
  ctx.lineTo(x + w - 20, wy - 18);
  ctx.moveTo(x + 22, wy - 22);
  ctx.lineTo(x + 16, wy - 26);
  ctx.stroke();
  // Rider leaning forward over the handlebars.
  drawWalker(ctx, x + 34, wy + 4, t, { body: '#16a085', legs: '#2d3436', dir: -1, stride: 1.6, hat: '#f1c40f' });
}

// A paraglider swooping down to land: slide under the pilot's feet.
export function drawSwoopGlider(ctx, x, y, w, h, t) {
  // Scale 1.15 puts the pilot's feet ~104 px below the canopy line, i.e. at the bottom of the box.
  drawParaglider(ctx, x + w / 2, y + h - 104, 1.15, '#e67e22', t);
}

// Height offset over time: the glider starts high and swoops down as it approaches.
export function swoopY(x) {
  return -clamp((x - 560) * 0.75, 0, 330);
}
