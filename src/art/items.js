// Pickups: rupee coins, power-ups and one souvenir per region.
import { roundRect } from './common.js';

const FLAG_COLORS = ['#2e6fd8', '#f5f5f0', '#d63031', '#27ae60', '#f1c40f'];

// A spinning gold rupee coin.
export function drawCoin(ctx, x, y, t, phase) {
  const spin = Math.cos(t * 4 + phase);
  const sx = Math.max(0.15, Math.abs(spin));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, 1);
  ctx.fillStyle = '#b8860b';
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = spin > 0 ? '#f5c542' : '#e0ac2b';
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  if (sx > 0.5) {
    ctx.fillStyle = '#9a6b0a';
    ctx.font = 'bold 10px "Nirmala UI", "Noto Sans Devanagari", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('रु', 0, 1);
  }
  ctx.restore();
}

// Glowing bubble behind any power-up or souvenir so it reads as "collect me".
function halo(ctx, x, y, r, color, t) {
  const pulse = 1 + Math.sin(t * 5) * 0.08;
  const g = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 1.5 * pulse);
  g.addColorStop(0, 'rgba(255,255,255,0.9)');
  g.addColorStop(0.6, color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.5 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
  ctx.stroke();
}

// ---------- Power-up icons (also used small in the HUD) ----------

export function drawMomo(ctx, x, y, s = 1) {
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(x, y + 7 * s, 16 * s, 5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const [dx, dy] of [[-7, 2], [7, 2], [0, -3]]) {
    const cx = x + dx * s;
    const cy = y + dy * s;
    ctx.fillStyle = '#f3e6cf';
    ctx.beginPath();
    ctx.arc(cx, cy, 6.5 * s, Math.PI, 0);
    ctx.lineTo(cx + 6.5 * s, cy + 3 * s);
    ctx.lineTo(cx - 6.5 * s, cy + 3 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c9b48e';
    ctx.lineWidth = 1 * s;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 6 * s);
    ctx.lineTo(cx - 3 * s, cy - 1 * s);
    ctx.moveTo(cx, cy - 6 * s);
    ctx.lineTo(cx + 3 * s, cy - 1 * s);
    ctx.stroke();
  }
  ctx.fillStyle = '#e74c3c';
  ctx.beginPath();
  ctx.arc(x + 12 * s, y + 6 * s, 2.5 * s, 0, Math.PI * 2);
  ctx.fill();
}

export function drawYakIcon(ctx, x, y, s = 1) {
  ctx.fillStyle = '#2f2622';
  ctx.beginPath();
  ctx.ellipse(x, y + 2 * s, 9 * s, 10 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#efe6d2';
  ctx.lineWidth = 3 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 6 * s, y - 5 * s);
  ctx.quadraticCurveTo(x - 16 * s, y - 8 * s, x - 12 * s, y - 16 * s);
  ctx.moveTo(x + 6 * s, y - 5 * s);
  ctx.quadraticCurveTo(x + 16 * s, y - 8 * s, x + 12 * s, y - 16 * s);
  ctx.stroke();
  ctx.fillStyle = '#f2ede3';
  ctx.fillRect(x - 3 * s, y - 8 * s, 6 * s, 4 * s);
  ctx.fillStyle = '#d9a63a';
  ctx.beginPath();
  ctx.arc(x, y + 13 * s, 3 * s, 0, Math.PI * 2);
  ctx.fill();
}

export function drawFlagIcon(ctx, x, y, s = 1, t = 0) {
  ctx.strokeStyle = '#555';
  ctx.lineWidth = 1 * s;
  ctx.beginPath();
  ctx.moveTo(x - 16 * s, y - 8 * s);
  ctx.quadraticCurveTo(x, y + 2 * s, x + 16 * s, y - 8 * s);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const f = (i + 0.5) / 5;
    const fx = x - 16 * s + f * 32 * s;
    const fy = y - 8 * s + Math.sin(f * Math.PI) * 5 * s;
    ctx.fillStyle = FLAG_COLORS[i];
    ctx.fillRect(fx - 2.8 * s, fy, 5.6 * s, (9 + Math.sin(t * 8 + i) * 1.2) * s);
  }
}

export function drawOxygen(ctx, x, y, s = 1) {
  ctx.fillStyle = '#e67e22';
  roundRect(ctx, x - 6 * s, y - 10 * s, 12 * s, 24 * s, 5 * s);
  ctx.fill();
  ctx.fillStyle = '#7f8c8d';
  ctx.fillRect(x - 3 * s, y - 15 * s, 6 * s, 5 * s);
  ctx.fillRect(x - 6 * s, y - 16 * s, 12 * s, 2.5 * s);
  ctx.fillStyle = '#fff';
  ctx.font = `bold ${7 * s}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('O₂', x, y + 2 * s);
}

const POWER_ICONS = { momo: drawMomo, yak: drawYakIcon, flag: drawFlagIcon, oxygen: drawOxygen };
const POWER_GLOW = { momo: 'rgba(243,156,18,0.55)', yak: 'rgba(141,110,99,0.55)', flag: 'rgba(39,174,96,0.5)', oxygen: 'rgba(52,152,219,0.55)' };

export function drawPowerIcon(ctx, id, x, y, s = 1, t = 0) {
  POWER_ICONS[id](ctx, x, y, s, t);
}

export function drawPowerItem(ctx, id, x, y, t) {
  halo(ctx, x, y, 20, POWER_GLOW[id], t);
  drawPowerIcon(ctx, id, x, y, 1, t);
}

// ---------- Souvenirs (one per region) ----------

const SOUVENIRS = {
  // Red Lakhey dance mask (Kathmandu valley festivals).
  mask(ctx, x, y) {
    ctx.fillStyle = '#d63031';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 12, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f1c40f';
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 8);
    ctx.lineTo(x - 8, y - 18);
    ctx.lineTo(x - 3, y - 11);
    ctx.lineTo(x, y - 19);
    ctx.lineTo(x + 3, y - 11);
    ctx.lineTo(x + 8, y - 18);
    ctx.lineTo(x + 12, y - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x - 5, y - 1, 3.5, 0, Math.PI * 2);
    ctx.arc(x + 5, y - 1, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(x - 5, y - 1, 1.6, 0, Math.PI * 2);
    ctx.arc(x + 5, y - 1, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    for (let i = -2; i <= 2; i++) ctx.fillRect(x + i * 3 - 1, y + 7, 2, 4);
  },
  // Juju dhau, Bhaktapur's "king of yogurts", in its clay bowl.
  'juju-dhau'(ctx, x, y) {
    ctx.fillStyle = '#b5573a';
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 2);
    ctx.quadraticCurveTo(x, y + 20, x + 15, y - 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath();
    ctx.ellipse(x, y - 2, 15, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f0d9a8';
    ctx.beginPath();
    ctx.ellipse(x + 3, y - 3, 6, 2, 0, 0, Math.PI * 2);
    ctx.fill();
  },
  'paraglider-wing'(ctx, x, y) {
    ctx.fillStyle = '#e67e22';
    ctx.beginPath();
    ctx.ellipse(x, y - 2, 17, 8, 0, Math.PI, 0);
    ctx.ellipse(x, y - 2, 17, 3, 0, 0, Math.PI, true);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(x - 7, y - 9, 4, 7);
    ctx.fillRect(x + 3, y - 9, 4, 7);
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 1);
    ctx.lineTo(x, y + 12);
    ctx.lineTo(x + 15, y - 1);
    ctx.stroke();
  },
  'rhino-badge'(ctx, x, y) {
    ctx.fillStyle = '#d9a63a';
    ctx.beginPath();
    ctx.arc(x, y, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#27632a';
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9c8c2';
    ctx.beginPath();
    ctx.ellipse(x + 2, y + 2, 8, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 6, y + 2, 4, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 9, y);
    ctx.lineTo(x - 10, y - 6);
    ctx.lineTo(x - 6, y - 1);
    ctx.closePath();
    ctx.fill();
  },
  lotus(ctx, x, y) {
    ctx.fillStyle = '#e86f9c';
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      ctx.save();
      ctx.translate(x, y + 6);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, -9, 4.5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#f8c6d6';
    ctx.beginPath();
    ctx.ellipse(x, y - 2, 3.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4f8f4a';
    ctx.beginPath();
    ctx.ellipse(x, y + 10, 14, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  },
  // Mustang apple.
  apple(ctx, x, y) {
    ctx.fillStyle = '#d63031';
    ctx.beginPath();
    ctx.arc(x - 5, y + 2, 9, 0, Math.PI * 2);
    ctx.arc(x + 5, y + 2, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(x - 6, y - 1, 2.5, 4, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6b4a2f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 6);
    ctx.lineTo(x + 2, y - 12);
    ctx.stroke();
    ctx.fillStyle = '#27ae60';
    ctx.beginPath();
    ctx.ellipse(x + 6, y - 11, 5, 2.5, -0.5, 0, Math.PI * 2);
    ctx.fill();
  },
  'prayer-flag'(ctx, x, y, t) {
    drawFlagIcon(ctx, x, y + 2, 1.1, t);
  },
  // Nepal's flag (two stacked pennants) on a summit pole.
  'summit-flag'(ctx, x, y) {
    ctx.fillStyle = '#7f8c8d';
    ctx.fillRect(x - 10, y - 16, 2.5, 32);
    ctx.fillStyle = '#003893';
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 17);
    ctx.lineTo(x + 13, y - 3);
    ctx.lineTo(x - 1, y - 3);
    ctx.lineTo(x + 13, y + 11);
    ctx.lineTo(x - 8, y + 11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#dc143c';
    ctx.beginPath();
    ctx.moveTo(x - 6.5, y - 13.5);
    ctx.lineTo(x + 8.5, y - 4.5);
    ctx.lineTo(x - 4, y - 4.5);
    ctx.lineTo(x + 8.5, y + 9.5);
    ctx.lineTo(x - 6.5, y + 9.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x - 3, y - 7, 1.6, 0, Math.PI * 2);
    ctx.arc(x - 3, y + 4, 2, 0, Math.PI * 2);
    ctx.fill();
  },
};

export function drawSouvenir(ctx, id, x, y, t) {
  halo(ctx, x, y, 24, 'rgba(241,196,15,0.55)', t);
  (SOUVENIRS[id] || SOUVENIRS.mask)(ctx, x, y, t);
}
