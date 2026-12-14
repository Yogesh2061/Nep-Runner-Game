// Everest Base Camp: the Khumbu glacier, expedition tents, and Sagarmatha with its summit plume.
import { W, H, GROUND_Y, hash } from '../util.js';
import { tiles, drawSnowRange, drawSun, drawPrayerFlags, drawChasm } from './common.js';

export const palette = {
  sky: ['#1f4f8f', '#5f93cc', '#cfe1f3'],
  snowRock: '#5f6f84',
  snow: '#f7fbff',
  rock: '#3f4a5a',
  glacier: '#dbe9f4',
  ice: '#a9d2ea',
  iceDark: '#7fb3d6',
  moraine: '#8a8f96',
  ground: '#eef4fa',
  groundShade: '#d3e2ef',
  tents: ['#f1c40f', '#e67e22', '#e74c3c', '#3498db'],
};

export function far(ctx, off, pal, t) {
  drawSun(ctx, 110, 80, 22, '#ffffff', 'rgba(255,255,255,0.5)');
  tiles(off * 0.4, 1700, (k, sx) => drawEverest(ctx, sx + 800, 330, pal, t));
  drawSnowRange(ctx, off * 0.7, 345, 110, pal.snowRock, pal.snow, 101, 1 / 140, 0.45);
}

export function mid(ctx, off, pal, t) {
  // Khumbu glacier: rumpled seracs above a band of moraine.
  ctx.fillStyle = pal.glacier;
  ctx.fillRect(0, 392, W, GROUND_Y - 392);
  tiles(off, 30, (k, sx) => {
    const hgt = 14 + hash(k * 1.9) * 30;
    const x = sx + hash(k) * 8;
    ctx.fillStyle = hash(k * 2.3) > 0.5 ? pal.ice : pal.glacier;
    ctx.beginPath();
    ctx.moveTo(x - 14, 400);
    ctx.lineTo(x + hash(k * 3.1) * 8, 400 - hgt);
    ctx.lineTo(x + 16, 400);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(70,120,170,0.18)';
    ctx.beginPath();
    ctx.moveTo(x + hash(k * 3.1) * 8, 400 - hgt);
    ctx.lineTo(x + 16, 400);
    ctx.lineTo(x + 4, 400);
    ctx.closePath();
    ctx.fill();
  });
  ctx.fillStyle = pal.moraine;
  ctx.fillRect(0, 398, W, 6);
  // Expedition tents with puja prayer flags.
  tiles(off, 460, (k, sx) => {
    if (hash(k * 5.7) < 0.3) return;
    const x = sx + 40 + hash(k * 2.9) * 220;
    const n = 2 + Math.floor(hash(k * 7.1) * 3);
    drawPrayerFlags(ctx, x - 10, 360, x + n * 40 + 20, 392, 6, 12, t + k);
    ctx.fillStyle = '#6f6c66';
    ctx.fillRect(x - 12, 358, 3, 50);
    for (let i = 0; i < n; i++) {
      const tx = x + i * 40 + hash(k * 11 + i) * 10;
      const ty = 425 + hash(k * 13 + i) * 18;
      ctx.fillStyle = pal.tents[Math.floor(hash(k * 17 + i) * pal.tents.length)];
      ctx.beginPath();
      ctx.ellipse(tx, ty, 18, 14, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.ellipse(tx + 2, ty, 5, 9, 0, Math.PI, 0);
      ctx.fill();
    }
  });
}

export function near(ctx, off, pal) {
  ctx.fillStyle = pal.ground;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = pal.groundShade;
  ctx.fillRect(0, GROUND_Y, W, 4);
  tiles(off, 120, (k, sx) => {
    ctx.beginPath();
    ctx.ellipse(sx + 60, GROUND_Y + 30 + hash(k) * 40, 40 + hash(k * 2) * 30, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  // Footprints.
  ctx.fillStyle = 'rgba(120,150,180,0.35)';
  tiles(off, 28, (k, sx) => {
    ctx.beginPath();
    ctx.ellipse(sx, GROUND_Y + 12 + (k % 2) * 6, 4, 2, 0, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawEverest(ctx, cx, by, pal, t) {
  // Summit plume streaming east (to the right) on the jet stream.
  const g = ctx.createLinearGradient(cx, 0, cx + 260, 0);
  g.addColorStop(0, 'rgba(255,255,255,0.7)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx + 4, by - 250);
  ctx.quadraticCurveTo(cx + 120, by - 262 + Math.sin(t * 0.8) * 6, cx + 260, by - 248);
  ctx.quadraticCurveTo(cx + 120, by - 228, cx + 10, by - 236);
  ctx.closePath();
  ctx.fill();
  // Everest's dark summit pyramid and Lhotse to its right.
  ctx.fillStyle = pal.rock;
  ctx.beginPath();
  ctx.moveTo(cx - 150, by);
  ctx.lineTo(cx - 60, by - 160);
  ctx.lineTo(cx, by - 252);
  ctx.lineTo(cx + 70, by - 170);
  ctx.lineTo(cx + 130, by - 205);
  ctx.lineTo(cx + 160, by - 190);
  ctx.lineTo(cx + 260, by);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = pal.snow;
  ctx.beginPath();
  ctx.moveTo(cx - 60, by - 160);
  ctx.lineTo(cx, by - 252);
  ctx.lineTo(cx + 8, by - 238);
  ctx.lineTo(cx - 20, by - 190);
  ctx.lineTo(cx - 4, by - 150);
  ctx.lineTo(cx - 36, by - 120);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + 104, by - 190);
  ctx.lineTo(cx + 130, by - 205);
  ctx.lineTo(cx + 160, by - 190);
  ctx.lineTo(cx + 140, by - 170);
  ctx.closePath();
  ctx.fill();
  // Nuptse wall in front, snowy.
  ctx.fillStyle = '#e9f1f9';
  ctx.beginPath();
  ctx.moveTo(cx - 260, by + 10);
  ctx.lineTo(cx - 170, by - 120);
  ctx.lineTo(cx - 130, by - 110);
  ctx.lineTo(cx - 80, by - 140);
  ctx.lineTo(cx - 20, by - 100);
  ctx.lineTo(cx + 60, by - 90);
  ctx.lineTo(cx + 120, by + 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(80,110,150,0.2)';
  ctx.beginPath();
  ctx.moveTo(cx - 80, by - 140);
  ctx.lineTo(cx - 20, by - 100);
  ctx.lineTo(cx + 60, by - 90);
  ctx.lineTo(cx + 120, by + 10);
  ctx.lineTo(cx - 60, by + 10);
  ctx.closePath();
  ctx.fill();
}

// ---------- Obstacles ----------

// A block of glacier ice: jump.
export function drawIceBlock(ctx, x, y, w, h) {
  ctx.fillStyle = '#bfe0f2';
  ctx.beginPath();
  ctx.moveTo(x + 4, y + h);
  ctx.lineTo(x, y + 14);
  ctx.lineTo(x + 18, y);
  ctx.lineTo(x + w - 10, y + 4);
  ctx.lineTo(x + w, y + 20);
  ctx.lineTo(x + w - 4, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8cc3e3';
  ctx.beginPath();
  ctx.moveTo(x + w - 10, y + 4);
  ctx.lineTo(x + w, y + 20);
  ctx.lineTo(x + w - 4, y + h);
  ctx.lineTo(x + w * 0.6, y + h);
  ctx.lineTo(x + w * 0.62, y + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillRect(x + 10, y + 14, 4, 18);
  ctx.fillRect(x + 18, y + 10, 3, 9);
}

// A crevasse in the glacier: jump.
export function drawCrevasse(ctx, x, y, w) {
  drawChasm(ctx, x, w, '#5f9cc9', '#0f2a4a', '#9cc9e6');
  ctx.fillStyle = '#f7fbff';
  ctx.beginPath();
  ctx.moveTo(x - 6, GROUND_Y);
  ctx.lineTo(x + 10, GROUND_Y);
  ctx.lineTo(x + 2, GROUND_Y + 8);
  ctx.closePath();
  ctx.moveTo(x + w + 6, GROUND_Y);
  ctx.lineTo(x + w - 10, GROUND_Y);
  ctx.lineTo(x + w - 2, GROUND_Y + 8);
  ctx.closePath();
  ctx.fill();
}

// A serac overhang with icicles at head height: slide under.
export function drawSerac(ctx, x, y, w, h, t) {
  const by = y + h;
  ctx.fillStyle = '#cfe6f5';
  ctx.beginPath();
  ctx.moveTo(x - 40, 0);
  ctx.lineTo(x + w + 40, 0);
  ctx.lineTo(x + w + 6, by - 30);
  ctx.lineTo(x - 6, by - 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#9fcbe6';
  ctx.fillRect(x - 20, 0, 10, by - 40);
  ctx.fillRect(x + w * 0.5, 0, 8, by - 36);
  ctx.fillStyle = '#e8f4fb';
  for (let i = 0; i < 7; i++) {
    const ix = x + i * (w / 6);
    const len = 14 + hash(i * 3.7) * 12;
    ctx.beginPath();
    ctx.moveTo(ix - 5, by - 28);
    ctx.lineTo(ix, by - 28 + len + (i % 2 ? 0 : 0));
    ctx.lineTo(ix + 5, by - 28);
    ctx.closePath();
    ctx.fill();
  }
}
