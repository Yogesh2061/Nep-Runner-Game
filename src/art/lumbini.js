// Lumbini: birthplace of the Buddha. Calm gardens, the Maya Devi temple, bodhi trees and monasteries.
import { W, H, GROUND_Y, hash } from '../util.js';
import { tiles, drawRidge, drawSun, drawPrayerFlags, drawWalker } from './common.js';
import { drawStupa } from './kathmandu.js';

export const palette = {
  sky: ['#f3c9a0', '#f7e0c4', '#fdf3e4'],
  plainFar: '#c9d3a6',
  trees: '#7fa766',
  treesDark: '#5f8a4c',
  lawn: '#9cc777',
  path: '#e6d6b6',
  pathEdge: '#c9b48e',
  pond: '#86bccb',
  white: '#f6f2e8',
  gold: '#e0aa3e',
};

export function far(ctx, off, pal, t) {
  drawSun(ctx, 700, 150, 46, '#fff4dc', 'rgba(255,225,180,0.55)');
  // Flat Terai plain: only a soft line of distant trees on the horizon.
  drawRidge(ctx, off * 0.5, 335, 22, pal.plainFar, 71, 1 / 90);
  tiles(off * 0.5, 1500, (k, sx) => drawPeacePagoda(ctx, sx + 900, 336, pal));
  drawRidge(ctx, off, 352, 18, pal.trees, 73, 1 / 60);
}

export function mid(ctx, off, pal, t) {
  ctx.fillStyle = pal.lawn;
  ctx.fillRect(0, 380, W, GROUND_Y - 380);
  tiles(off, 1100, (k, sx) => {
    if (k !== 0 && hash(k * 6.3) < 0.2) return;
    drawMayaDevi(ctx, sx + 300 + hash(k * 1.9) * 400, 410, pal);
  });
  tiles(off, 520, (k, sx) => {
    const kind = hash(k * 9.1);
    const x = sx + 80 + hash(k * 2.3) * 300;
    if (kind < 0.45) drawBodhiTree(ctx, x, GROUND_Y - 6, pal, t, k);
    else if (kind < 0.7) drawStupa(ctx, x, GROUND_Y - 10, 0.55, t);
  });
}

export function near(ctx, off, pal) {
  ctx.fillStyle = pal.path;
  ctx.fillRect(0, GROUND_Y, W, 18);
  ctx.fillStyle = pal.pathEdge;
  ctx.fillRect(0, GROUND_Y, W, 3);
  ctx.fillRect(0, GROUND_Y + 16, W, 2);
  ctx.fillStyle = pal.lawn;
  ctx.fillRect(0, GROUND_Y + 18, W, H - GROUND_Y - 18);
  // Small marigold beds.
  tiles(off, 160, (k, sx) => {
    if (hash(k * 4.4) < 0.4) return;
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#f39c12' : '#f1c40f';
      ctx.beginPath();
      ctx.arc(sx + 20 + i * 9, GROUND_Y + 40 + (i % 2) * 6, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function drawPeacePagoda(ctx, cx, by, pal) {
  ctx.fillStyle = pal.white;
  ctx.fillRect(cx - 60, by - 12, 120, 12);
  ctx.fillRect(cx - 46, by - 20, 92, 8);
  ctx.beginPath();
  ctx.arc(cx, by - 20, 38, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(cx - 8, by - 66, 16, 10);
  ctx.beginPath();
  ctx.moveTo(cx - 6, by - 66);
  ctx.lineTo(cx, by - 100);
  ctx.lineTo(cx + 6, by - 66);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = pal.gold;
  ctx.fillRect(cx - 6, by - 46, 12, 14);
  ctx.beginPath();
  ctx.arc(cx, by - 46, 6, Math.PI, 0);
  ctx.fill();
}

function drawMayaDevi(ctx, cx, by, pal) {
  // Sacred pond (Puskarini) in front.
  ctx.fillStyle = pal.pond;
  ctx.beginPath();
  ctx.ellipse(cx - 130, by + 22, 60, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Temple: a white, low, stepped building.
  ctx.fillStyle = pal.white;
  ctx.fillRect(cx - 80, by - 46, 160, 46);
  ctx.fillStyle = '#e2dccd';
  ctx.fillRect(cx - 80, by - 8, 160, 8);
  ctx.fillStyle = pal.white;
  ctx.fillRect(cx - 40, by - 70, 80, 24);
  ctx.fillRect(cx - 16, by - 86, 32, 16);
  ctx.fillStyle = pal.gold;
  ctx.beginPath();
  ctx.moveTo(cx - 8, by - 86);
  ctx.lineTo(cx, by - 104);
  ctx.lineTo(cx + 8, by - 86);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b9b2a0';
  for (let i = 0; i < 6; i++) ctx.fillRect(cx - 70 + i * 26, by - 36, 10, 18);
  // Ashoka pillar beside it, behind a small railing.
  ctx.fillStyle = '#cdbf9f';
  ctx.fillRect(cx + 110, by - 92, 9, 92);
  ctx.beginPath();
  ctx.arc(cx + 114.5, by - 92, 6, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = '#7a6a50';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx + 96, by - 10);
  ctx.lineTo(cx + 134, by - 10);
  for (let i = 0; i < 5; i++) {
    ctx.moveTo(cx + 96 + i * 9.5, by - 10);
    ctx.lineTo(cx + 96 + i * 9.5, by);
  }
  ctx.stroke();
}

function drawBodhiTree(ctx, x, by, pal, t, k) {
  ctx.fillStyle = '#6b5234';
  ctx.fillRect(x - 7, by - 70, 14, 70);
  ctx.fillStyle = pal.treesDark;
  ctx.beginPath();
  ctx.ellipse(x, by - 96, 72, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.trees;
  ctx.beginPath();
  ctx.ellipse(x - 20, by - 108, 44, 26, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 26, by - 100, 40, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  drawPrayerFlags(ctx, x - 60, by - 70, x + 60, by - 66, 10, 9, t + k);
}

// ---------- Obstacles (a gentle level) ----------

// A monk walking slowly along the path, the same way you are going: jump over.
export function drawMonk(ctx, x, y, w, h, t) {
  drawWalker(ctx, x + w / 2, y + h, t, { body: '#8e2b2b', legs: '#7a2424', dir: 1, stride: 0.6 });
  // Saffron sash.
  ctx.strokeStyle = '#e8a33a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w / 2 - 5, y + h - 50);
  ctx.lineTo(x + w / 2 + 6, y + h - 32);
  ctx.stroke();
}

// Row of brass butter lamps on a low stand: jump.
export function drawLamps(ctx, x, y, w, h, t) {
  ctx.fillStyle = '#7a5a3a';
  ctx.fillRect(x, y + h - 14, w, 14);
  ctx.fillStyle = '#5f452c';
  ctx.fillRect(x + 4, y + h - 4, w - 8, 4);
  for (let i = 0; i < 5; i++) {
    const lx = x + 8 + i * ((w - 16) / 4);
    ctx.fillStyle = '#d9a63a';
    ctx.beginPath();
    ctx.moveTo(lx - 5, y + h - 14);
    ctx.lineTo(lx - 3, y + h - 22);
    ctx.lineTo(lx + 3, y + h - 22);
    ctx.lineTo(lx + 5, y + h - 14);
    ctx.closePath();
    ctx.fill();
    const f = 1 + Math.sin(t * 12 + i * 2) * 0.2;
    ctx.fillStyle = '#ffcf5a';
    ctx.beginPath();
    ctx.ellipse(lx, y + h - 27, 2.5, 5 * f, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// A small lotus pond across the path: jump.
export function drawLotusPond(ctx, x, y, w) {
  ctx.fillStyle = '#5f9fb0';
  ctx.beginPath();
  ctx.moveTo(x, GROUND_Y);
  ctx.lineTo(x + w, GROUND_Y);
  ctx.lineTo(x + w - 6, H);
  ctx.lineTo(x + 6, H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4f8f4a';
  for (const [dx, dy] of [[0.25, 10], [0.6, 22], [0.4, 40]]) {
    ctx.beginPath();
    ctx.ellipse(x + w * dx, GROUND_Y + dy, 10, 4, 0, 0.3, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#f5a3c0';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.6, GROUND_Y + 18, 4, 7, -0.5, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.6 + 6, GROUND_Y + 18, 4, 7, 0.5, 0, Math.PI * 2);
  ctx.fill();
}
