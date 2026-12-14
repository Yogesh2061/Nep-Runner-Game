// Bhaktapur: warm brick squares, carved wooden windows and the five-tiered Nyatapola temple.
// Minimal second region, there to prove the region engine (banner + crossfade) end to end.
import { W, H, GROUND_Y, hash } from '../util.js';
import { tiles, drawSnowRange, drawRidge, drawSun } from './common.js';

export const palette = {
  sky: ['#f0b77a', '#f6d6a8', '#fbeedb'],
  snowRock: '#c9ad9c',
  snow: '#fbf3ea',
  hillFar: '#b39a78',
  hill: '#9a8560',
  bricks: ['#a8472f', '#b5533a', '#9c3f2a', '#bd6244'],
  wood: '#4a2a1a',
  roof: '#6b2e1f',
  gold: '#d9a63a',
  plaza: '#b0644a',
  plazaEdge: '#8a4632',
  plazaLine: 'rgba(60,20,10,0.35)',
};

export function far(ctx, off, pal, t) {
  drawSun(ctx, 700, 130, 40, '#fff1d6', 'rgba(255,214,150,0.6)');
  drawSnowRange(ctx, off * 0.35, 260, 130, pal.snowRock, pal.snow, 5);
  ctx.fillStyle = 'rgba(251,238,219,0.35)';
  ctx.fillRect(0, 180, W, 140);
  drawRidge(ctx, off * 0.7, 330, 55, pal.hillFar, 23, 1 / 170);
  tiles(off, 1200, (k, sx) => {
    if (hash(k * 2.3 + 4) < 0.15) return;
    drawPagoda(ctx, sx + 300 + hash(k * 6.1) * 600, 345, 0.9, pal);
  });
  drawRidge(ctx, off, 355, 25, pal.hill, 29, 1 / 110);
}

export function mid(ctx, off, pal) {
  tiles(off, 240, (k, sx) => {
    let x = sx;
    for (let j = 0; j < 2; j++) {
      const seed = k * 2 + j + 500;
      const w = 90 + hash(seed * 1.7) * 25;
      const h = 80 + hash(seed * 3.1) * 60;
      const col = pal.bricks[Math.floor(hash(seed * 4.3) * pal.bricks.length)];
      drawNewarHouse(ctx, x, w, h, col, pal);
      x += w + 8 + hash(seed * 5.9) * 12;
    }
  });
}

export function near(ctx, off, pal) {
  ctx.fillStyle = pal.plaza;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = pal.plazaEdge;
  ctx.fillRect(0, GROUND_Y, W, 4);
  ctx.strokeStyle = pal.plazaLine;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let r = 0; r < 9; r++) {
    const y = GROUND_Y + 4 + r * 10;
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    tiles(off + (r % 2) * 11, 22, (k, sx) => {
      ctx.moveTo(sx, y);
      ctx.lineTo(sx, y + 10);
    });
  }
  ctx.stroke();
}

function drawPagoda(ctx, cx, by, s, pal) {
  for (let i = 0; i < 5; i++) {
    const w = (150 - i * 22) * s;
    ctx.fillStyle = i % 2 ? '#9c3f2a' : '#b5533a';
    ctx.fillRect(cx - w / 2, by - (i + 1) * 9 * s, w, 9 * s);
  }
  let y = by - 45 * s;
  for (let i = 0; i < 5; i++) {
    const tierW = (62 - i * 9) * s;
    const roofW = tierW + (34 - i * 3) * s;
    ctx.fillStyle = pal.wood;
    ctx.fillRect(cx - tierW / 2, y - 14 * s, tierW, 14 * s);
    y -= 14 * s;
    ctx.fillStyle = pal.roof;
    ctx.beginPath();
    ctx.moveTo(cx - roofW / 2, y + 4 * s);
    ctx.lineTo(cx - tierW / 2 + 4 * s, y - 13 * s);
    ctx.lineTo(cx + tierW / 2 - 4 * s, y - 13 * s);
    ctx.lineTo(cx + roofW / 2, y + 4 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = pal.gold;
    ctx.fillRect(cx - roofW / 2, y + 2 * s, roofW, 2 * s);
    y -= 13 * s;
  }
  ctx.fillStyle = '#e0aa3e';
  ctx.beginPath();
  ctx.moveTo(cx - 5 * s, y);
  ctx.lineTo(cx, y - 22 * s);
  ctx.lineTo(cx + 5 * s, y);
  ctx.closePath();
  ctx.fill();
}

function drawNewarHouse(ctx, x, w, h, col, pal) {
  const top = GROUND_Y - h;
  ctx.fillStyle = col;
  ctx.fillRect(x, top, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let y = top + 6; y < GROUND_Y; y += 6) ctx.fillRect(x, y, w, 1);
  // Overhanging tiled roof.
  ctx.fillStyle = pal.roof;
  ctx.beginPath();
  ctx.moveTo(x - 10, top + 4);
  ctx.lineTo(x + 6, top - 14);
  ctx.lineTo(x + w - 6, top - 14);
  ctx.lineTo(x + w + 10, top + 4);
  ctx.closePath();
  ctx.fill();
  // Carved wooden windows: a wide centre window and narrower side ones.
  for (let f = 0; ; f++) {
    const wy = top + 14 + f * 32;
    if (wy + 20 > GROUND_Y - 36) break;
    drawLatticeWindow(ctx, x + w / 2 - 12, wy, 24, 20, pal);
    drawLatticeWindow(ctx, x + 8, wy + 3, 12, 15, pal);
    drawLatticeWindow(ctx, x + w - 20, wy + 3, 12, 15, pal);
  }
  // Doorway.
  ctx.fillStyle = pal.wood;
  ctx.fillRect(x + w / 2 - 10, GROUND_Y - 30, 20, 30);
  ctx.fillStyle = '#2b170e';
  ctx.fillRect(x + w / 2 - 7, GROUND_Y - 26, 14, 26);
}

function drawLatticeWindow(ctx, x, y, w, h, pal) {
  ctx.fillStyle = pal.wood;
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#2b170e';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(160,110,60,0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 4; i < w; i += 4) {
    ctx.moveTo(x + i, y);
    ctx.lineTo(x + i, y + h);
  }
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

// ---------- Obstacles ----------

// Stack of clay pots drying in the square (Bhaktapur's Pottery Square): jump over.
export function drawPots(ctx, x, y, w, h) {
  const pot = (cx, bottom, r) => {
    ctx.fillStyle = '#c4683f';
    ctx.beginPath();
    ctx.ellipse(cx, bottom - r * 0.9, r, r * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a3522f';
    ctx.beginPath();
    ctx.ellipse(cx, bottom - r * 1.75, r * 0.55, r * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.4, bottom - r, r * 0.18, r * 0.45, 0.3, 0, Math.PI * 2);
    ctx.fill();
  };
  pot(x + 18, y + h, 17);
  pot(x + w - 18, y + h, 17);
  pot(x + w / 2, y + h - 28, 15);
}

// A flock of pigeons flying low across the square: slide under.
export function drawPigeons(ctx, x, y, w, h, t) {
  for (let i = 0; i < 7; i++) {
    const px = x + 8 + hash(i * 3.3) * (w - 16);
    const py = y + 30 + hash(i * 5.1) * (h - 60) + Math.sin(t * 3 + i) * 3;
    const flap = Math.sin(t * 14 + i * 1.7);
    ctx.fillStyle = '#8e98a3';
    ctx.beginPath();
    ctx.ellipse(px, py, 10, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6f7a86';
    ctx.beginPath();
    ctx.arc(px - 9, py - 3, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e17055';
    ctx.fillRect(px - 15, py - 3, 3, 1.6);
    ctx.fillStyle = '#b8c0c9';
    ctx.beginPath();
    ctx.moveTo(px - 3, py - 1);
    ctx.lineTo(px + 3, py - 1 - 12 * flap);
    ctx.lineTo(px + 10, py - 1);
    ctx.closePath();
    ctx.fill();
  }
}
