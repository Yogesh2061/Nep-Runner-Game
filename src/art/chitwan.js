// Chitwan: sal forest, elephant grass and the Rapti river; rhinos, elephants and crocodiles.
import { W, H, GROUND_Y, hash } from '../util.js';
import { tiles, drawRidge, drawSun, drawBoatHull } from './common.js';

export const palette = {
  sky: ['#9fd1c0', '#d4ecd2', '#f4f1d2'],
  hillFar: '#9bbfa3',
  hill: '#78a383',
  canopy: ['#2f6b3a', '#3d7f45', '#25592f', '#4a8a4a'],
  trunk: '#5a4632',
  river: '#6aa8b0',
  riverDark: '#4f8f99',
  trail: '#9a7650',
  trailDark: '#7e5f3e',
  grass: '#87a840',
  tallGrass: '#b5bd62',
};

export function far(ctx, off, pal) {
  drawSun(ctx, 760, 120, 34, '#fffbe0', 'rgba(255,250,210,0.55)');
  drawRidge(ctx, off * 0.4, 300, 60, pal.hillFar, 61, 1 / 220);
  drawRidge(ctx, off * 0.7, 330, 45, pal.hill, 67, 1 / 180);
  ctx.fillStyle = 'rgba(244,241,210,0.25)';
  ctx.fillRect(0, 230, W, 120);
}

export function mid(ctx, off, pal, t) {
  // Sal trees on the far bank.
  tiles(off, 120, (k, sx) => {
    const x = sx + hash(k * 1.3) * 60;
    const top = 200 + hash(k * 2.1) * 70;
    ctx.fillStyle = pal.trunk;
    ctx.fillRect(x - 5, top, 10, 400 - top);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = pal.canopy[Math.floor(hash(k * 3 + i) * pal.canopy.length)];
      ctx.beginPath();
      ctx.arc(x + (hash(k * 5 + i) - 0.5) * 60, top + (hash(k * 7 + i) - 0.3) * 40, 26 + hash(k * 11 + i) * 18, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.fillStyle = pal.canopy[2];
  ctx.fillRect(0, 380, W, 22);
  // Rapti river.
  const g = ctx.createLinearGradient(0, 398, 0, GROUND_Y);
  g.addColorStop(0, pal.river);
  g.addColorStop(1, pal.riverDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 398, W, GROUND_Y - 398);
  ctx.fillStyle = '#ffffff';
  tiles(off, 90, (k, sx) => {
    ctx.globalAlpha = 0.12 + 0.15 * (0.5 + 0.5 * Math.sin(t * 2.5 + k));
    ctx.fillRect(sx + hash(k) * 50, 406 + hash(k * 3.3) * 32, 22 + hash(k * 1.9) * 24, 2);
  });
  ctx.globalAlpha = 1;
  // Dugout canoe now and then.
  tiles(off, 700, (k, sx) => {
    if (hash(k * 8.1) < 0.5) return;
    const bx = sx + hash(k * 2.2) * 500;
    drawBoatHull(ctx, bx, 420 + Math.sin(t * 1.4 + k) * 1.2, 70, 9, '#6b4a2f', '#4f3420');
  });
  // Elephant grass along the bank.
  ctx.fillStyle = pal.tallGrass;
  tiles(off, 18, (k, sx) => {
    const gx = sx + hash(k * 1.7) * 10;
    const gh = 24 + hash(k * 2.9) * 30;
    ctx.beginPath();
    ctx.moveTo(gx - 3, GROUND_Y);
    ctx.lineTo(gx + Math.sin(t * 1.5 + k) * 3, GROUND_Y - gh);
    ctx.lineTo(gx + 3, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  });
}

export function near(ctx, off, pal) {
  ctx.fillStyle = pal.trail;
  ctx.fillRect(0, GROUND_Y, W, 18);
  ctx.fillStyle = pal.trailDark;
  ctx.fillRect(0, GROUND_Y, W, 3);
  ctx.fillRect(0, GROUND_Y + 9, W, 2);
  ctx.fillStyle = pal.grass;
  ctx.fillRect(0, GROUND_Y + 18, W, H - GROUND_Y - 18);
  ctx.fillStyle = pal.tallGrass;
  tiles(off, 14, (k, sx) => {
    const gx = sx + hash(k * 3.7) * 8;
    const gh = 16 + hash(k * 1.1) * 26;
    ctx.beginPath();
    ctx.moveTo(gx - 2.5, H);
    ctx.lineTo(gx + (hash(k) - 0.5) * 8, H - gh);
    ctx.lineTo(gx + 2.5, H);
    ctx.closePath();
    ctx.fill();
  });
}

// ---------- Obstacles ----------

// Greater one-horned rhino: jump.
export function drawRhino(ctx, x, y, w, h, t) {
  const body = '#8d8f8a';
  const dark = '#6f716c';
  ctx.fillStyle = dark;
  for (const [i, lx] of [x + 34, x + 50, x + 84, x + 100].entries()) {
    const step = Math.sin(t * 9 + i * 1.6) * 2;
    ctx.fillRect(lx + step, y + 36, 12, h - 36);
  }
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(x + 68, y + 28, 50, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 48, y + 28, 19, -1.2, 1.2);
  ctx.moveTo(x + 96, y + 12);
  ctx.arc(x + 86, y + 28, 19, -1, 1.2);
  ctx.stroke();
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(x + 20, y + 36, 20, 14, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d2c2';
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 32);
  ctx.lineTo(x + 2, y + 10);
  ctx.lineTo(x + 14, y + 28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.ellipse(x + 30, y + 22, 4, 8, -0.4 + Math.sin(t * 3) * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(x + 18, y + 34, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

// Elephant calf: jump.
export function drawElephant(ctx, x, y, w, h, t) {
  const body = '#8a8a92';
  const dark = '#707079';
  ctx.fillStyle = dark;
  for (const [i, lx] of [x + 40, x + 56, x + 76, x + 90].entries()) {
    const step = Math.sin(t * 7 + i * 1.6) * 2;
    ctx.fillRect(lx + step, y + 40, 13, h - 40);
  }
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(x + 66, y + 34, 38, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 28, y + 30, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = body;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 40);
  ctx.quadraticCurveTo(x + 4, y + 58, x + 8 + Math.sin(t * 3) * 4, y + h - 6);
  ctx.stroke();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.ellipse(x + 40, y + 30, 12, 17, 0.2 + Math.sin(t * 4) * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(x + 22, y + 25, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 103, y + 32);
  ctx.lineTo(x + 108, y + 50 + Math.sin(t * 5) * 3);
  ctx.stroke();
}

// Crocodile in a muddy channel across the trail: jump over the water.
export function drawCroc(ctx, x, y, w, h, t) {
  ctx.fillStyle = '#4b6f5c';
  ctx.beginPath();
  ctx.moveTo(x, GROUND_Y);
  ctx.lineTo(x + w, GROUND_Y);
  ctx.lineTo(x + w - 8, H);
  ctx.lineTo(x + 8, H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5f8b77';
  ctx.fillRect(x + 6, GROUND_Y + 6, w - 12, 3);
  const bob = Math.sin(t * 2) * 1.5;
  const cy = GROUND_Y + 4 + bob;
  ctx.fillStyle = '#3d5a2e';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, cy, w * 0.36, 6, 0, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + w / 2 + 14, cy - 5, 4, 0, Math.PI * 2);
  ctx.arc(x + w / 2 + 24, cy - 5, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8d84a';
  ctx.beginPath();
  ctx.arc(x + w / 2 + 14, cy - 6, 1.7, 0, Math.PI * 2);
  ctx.arc(x + w / 2 + 24, cy - 6, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 5; i++) ctx.fillRect(x + w / 2 - 30 + i * 6, cy - 1, 2, 3);
}

// Hanging vines with a grey langur dangling at head height: slide under.
export function drawVines(ctx, x, y, w, h, t) {
  const sway = Math.sin(t * 1.5) * 4;
  ctx.strokeStyle = '#3f7a35';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const vx = x + 8 + i * (w - 16) / 4;
    const len = y + h - 30 - hash(i * 3.3) * 50;
    ctx.moveTo(vx, 0);
    ctx.quadraticCurveTo(vx + sway * 2, len / 2, vx + sway, len);
  }
  ctx.stroke();
  ctx.fillStyle = '#4f9a3f';
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.ellipse(x + hash(i * 2.1) * w + sway, y + 20 + hash(i * 4.3) * (h - 70), 6, 3, hash(i) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Langur: grey body, black face, long tail.
  // Hangs by both arms from a vine; feet reach the bottom of the box.
  const mx = x + w / 2 + sway;
  const my = y + h - 30; // body centre
  ctx.strokeStyle = '#b9b8b2';
  ctx.lineCap = 'round';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(mx - 4, my - 12);
  ctx.lineTo(mx - 6 + sway * 0.5, y + 40);
  ctx.moveTo(mx + 4, my - 12);
  ctx.lineTo(mx + 6 + sway * 0.5, y + 40);
  ctx.moveTo(mx - 4, my + 12);
  ctx.lineTo(mx - 6, y + h - 2);
  ctx.moveTo(mx + 4, my + 12);
  ctx.lineTo(mx + 7, y + h - 4);
  ctx.moveTo(mx + 6, my + 10);
  ctx.quadraticCurveTo(mx + 34, my + 14, mx + 30, my - 22 + Math.sin(t * 3) * 5);
  ctx.stroke();
  ctx.fillStyle = '#c9c8c2';
  ctx.beginPath();
  ctx.ellipse(mx, my, 9, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(mx - 2, my - 20, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(mx - 4, my - 19, 5, 0, Math.PI * 2);
  ctx.fill();
}
