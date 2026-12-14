// In-game heads-up display: distance, best, region, coins, active power-ups, the "Welcome to ..."
// banner and short toast messages ("Yak ride!").
import { W } from './util.js';
import { CONFIG } from './config.js';
import { roundRect } from './art/common.js';
import { drawCoin, drawPowerIcon } from './art/items.js';

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Nirmala UI", sans-serif';
const FLAG_COLORS = ['#2e6fd8', '#f5f5f0', '#d63031', '#27ae60', '#f1c40f'];

function outlined(ctx, text, x, y) {
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = '#fff';
  ctx.fillText(text, x, y);
}

function wrap(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export class Hud {
  constructor() {
    this.banner = null;
    this.toasts = [];
  }

  toast(text, color = '#ffe08a') {
    this.toasts.push({ text, color, t: 0 });
    if (this.toasts.length > 3) this.toasts.shift();
  }

  showBanner(region, lap) {
    this.banner = { region, lap, t: 0 };
  }

  clear() {
    this.banner = null;
    this.toasts.length = 0;
  }

  update(dt) {
    for (const t of this.toasts) t.t += dt;
    this.toasts = this.toasts.filter((t) => t.t < 1.6);
    if (!this.banner) return;
    this.banner.t += dt;
    if (this.banner.t > CONFIG.bannerTime) this.banner = null;
  }

  draw(ctx, game) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = `800 34px ${FONT}`;
    outlined(ctx, `${Math.floor(game.meters)} m`, 24, 16);
    ctx.font = `600 15px ${FONT}`;
    outlined(ctx, `BEST ${game.best} m`, 26, 56);
    const r = game.regions.current;
    outlined(ctx, `${r.name} · ${r.nameNe}${game.regions.lap ? `  ·  lap ${game.regions.lap + 1}` : ''}`, 26, 76);
    // Coins.
    drawCoin(ctx, 36, 110, 0, 0);
    ctx.font = `800 20px ${FONT}`;
    ctx.textBaseline = 'middle';
    outlined(ctx, `${game.runCoins}`, 52, 111);
    ctx.restore();
    this.drawPowers(ctx, game.power, game.time);
    if (this.banner) this.drawBanner(ctx);
    this.drawToasts(ctx);
  }

  // Active power-ups as icons with a draining bar, plus spare oxygen tanks, top centre-right.
  drawPowers(ctx, power, t) {
    let x = W - 150;
    const y = 36;
    const pills = power.active();
    for (let i = 0; i < power.oxygen; i++) pills.push({ id: 'oxygen', left: 1 });
    for (const p of pills) {
      x -= 58;
      ctx.fillStyle = 'rgba(16,22,36,0.55)';
      roundRect(ctx, x - 24, y - 22, 50, 50, 10);
      ctx.fill();
      drawPowerIcon(ctx, p.id, x + 1, y - 1, 0.9, t);
      if (p.id !== 'oxygen') {
        const low = p.left < 0.25 && Math.floor(t * 8) % 2 === 0;
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.fillRect(x - 18, y + 18, 38, 4);
        ctx.fillStyle = low ? '#ff6b6b' : '#2ee59d';
        ctx.fillRect(x - 18, y + 18, 38 * p.left, 4);
      }
    }
  }

  drawToasts(ctx) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.font = `800 26px ${FONT}`;
    this.toasts.forEach((toast, i) => {
      const a = toast.t < 0.15 ? toast.t / 0.15 : toast.t > 1.2 ? Math.max(0, (1.6 - toast.t) / 0.4) : 1;
      const y = 290 + i * 34 - toast.t * 18;
      ctx.globalAlpha = a;
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.strokeText(toast.text, W / 2, y);
      ctx.fillStyle = toast.color;
      ctx.fillText(toast.text, W / 2, y);
    });
    ctx.restore();
  }

  drawBanner(ctx) {
    const { region, lap, t } = this.banner;
    const T = CONFIG.bannerTime;
    const a = t < 0.35 ? t / 0.35 : t > T - 0.6 ? Math.max(0, (T - t) / 0.6) : 1;
    const panelW = 600;
    const x = (W - panelW) / 2;
    const y = 104 - (1 - a) * 20;

    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = `400 16px ${FONT}`;
    const factLines = wrap(ctx, region.fact, panelW - 60);
    const panelH = 96 + factLines.length * 21 + (lap ? 22 : 0);

    ctx.fillStyle = 'rgba(16,22,36,0.68)';
    roundRect(ctx, x, y, panelW, panelH, 14);
    ctx.fill();
    // Prayer-flag strip along the top edge.
    const fw = panelW / 15;
    for (let i = 0; i < 15; i++) {
      ctx.fillStyle = FLAG_COLORS[i % 5];
      ctx.fillRect(x + i * fw + 3, y + 6, fw - 6, 7);
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#fff';
    ctx.font = `800 32px ${FONT}`;
    ctx.fillText(`Welcome to ${region.name}`, W / 2, y + 22);
    ctx.fillStyle = '#f1c40f';
    ctx.font = `600 18px ${FONT}`;
    ctx.fillText(region.nameNe, W / 2, y + 60);
    let ty = y + 88;
    if (lap) {
      ctx.fillStyle = '#ff9f6b';
      ctx.font = `700 16px ${FONT}`;
      ctx.fillText(`Lap ${lap + 1}: faster!`, W / 2, ty);
      ty += 22;
    }
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = `400 16px ${FONT}`;
    factLines.forEach((line, i) => ctx.fillText(line, W / 2, ty + i * 21));
    ctx.restore();
  }
}
