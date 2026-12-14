// In-game heads-up display: distance, best, current region, and the "Welcome to ..." banner.
import { W } from './util.js';
import { CONFIG } from './config.js';
import { roundRect } from './art/common.js';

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
  }

  showBanner(region, lap) {
    this.banner = { region, lap, t: 0 };
  }

  clear() {
    this.banner = null;
  }

  update(dt) {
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
    ctx.restore();
    if (this.banner) this.drawBanner(ctx);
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
