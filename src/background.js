// Parallax background: sky, then far / mid / near layers scrolling at different speeds.
// During a region change, the new region is drawn to an offscreen canvas and faded in on top.
import { drawSky } from './art/common.js';

const FAR = 0.12;
const MID = 0.4;
const NEAR = 1;

export class Background {
  constructor() {
    this.off = document.createElement('canvas');
    this.offCtx = this.off.getContext('2d');
    this.k = 1;
  }

  resize(pixelW, pixelH, k) {
    this.off.width = pixelW;
    this.off.height = pixelH;
    this.k = k;
  }

  drawRegion(ctx, region, scroll, t) {
    const pal = region.palette;
    drawSky(ctx, pal.sky);
    region.layers.far(ctx, scroll * FAR, pal, t);
    region.layers.mid(ctx, scroll * MID, pal, t);
    region.layers.near(ctx, scroll * NEAR, pal, t);
  }

  draw(ctx, regions, scroll, t) {
    const { current, previous, blend } = regions;
    if (!previous || blend >= 1) {
      this.drawRegion(ctx, current, scroll, t);
      return;
    }
    this.drawRegion(ctx, previous, scroll, t);
    const o = this.offCtx;
    o.setTransform(this.k, 0, 0, this.k, 0, 0);
    this.drawRegion(o, current, scroll, t);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = blend;
    ctx.drawImage(this.off, 0, 0);
    ctx.restore();
  }
}
