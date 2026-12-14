// The runner: physics plus a simple vector run cycle, drawn in the chosen character's style
// (see characters.js).
import { GROUND_Y } from './util.js';
import { CONFIG } from './config.js';
import { drawYak } from './art/namche.js';
import { CHARACTERS } from './characters.js';

export class Player {
  constructor() {
    this.x = 180;
    this.canDoubleJump = false; // Lakhey's perk
    this.style = CHARACTERS[0].style;
    this.reset();
  }

  reset() {
    this.y = GROUND_Y;
    this.vy = 0;
    this.onGround = true;
    this.jumps = 0;
    this.slideT = 0;
    this.pendingSlide = false;
    this.phase = 0;
    this.dead = false;
    this.rot = 0;
    this.mounted = false; // riding a yak (power-up)
  }

  get sliding() {
    return this.slideT > 0 && this.onGround;
  }

  jump() {
    if (this.dead) return false;
    if (this.onGround) {
      this.vy = -CONFIG.jumpVelocity;
      this.onGround = false;
      this.jumps = 1;
      this.slideT = 0;
      this.pendingSlide = false;
      return true;
    }
    if (this.canDoubleJump && this.jumps < 2) {
      this.vy = -CONFIG.doubleJumpVelocity;
      this.jumps = 2;
      return true;
    }
    return false;
  }

  // On the ground: slide. In the air: drop fast, then slide on landing.
  slide() {
    if (this.dead || this.mounted) return;
    if (this.onGround) {
      this.slideT = CONFIG.slideTime;
    } else {
      this.vy = Math.max(this.vy, CONFIG.fastFallVelocity);
      this.pendingSlide = true;
    }
  }

  // Keeps a slide going while the slide key is held.
  holdSlide() {
    if (this.onGround && this.slideT > 0) this.slideT = Math.max(this.slideT, 0.08);
  }

  die() {
    this.dead = true;
    this.onGround = false;
    this.vy = -520;
    this.slideT = 0;
  }

  // gravityScale < 1 makes jumps float (Mustang wind gusts).
  update(dt, speed, gravityScale = 1) {
    if (this.dead) {
      this.vy += CONFIG.gravity * dt;
      this.y += this.vy * dt;
      this.rot -= dt * 7;
      return;
    }
    if (!this.onGround) {
      this.vy += CONFIG.gravity * gravityScale * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
        this.jumps = 0;
        if (this.pendingSlide) {
          this.slideT = CONFIG.slideTime;
          this.pendingSlide = false;
        }
      }
    }
    if (this.slideT > 0) this.slideT -= dt;
    this.phase += dt * (6 + speed / 60);
  }

  hitbox() {
    if (this.mounted) return { x: this.x - 40, y: this.y - 104, w: 80, h: 100 };
    if (this.sliding) return { x: this.x - 20, y: this.y - 30, w: 40, h: 28 };
    return { x: this.x - 13, y: this.y - 66, w: 26, h: 62 };
  }

  // ---------- Drawing ----------

  draw(ctx, t = 0) {
    if (!this.dead) {
      const lift = Math.min(1, (GROUND_Y - this.y) / 160);
      ctx.fillStyle = `rgba(0,0,0,${0.22 * (1 - lift * 0.6)})`;
      ctx.beginPath();
      ctx.ellipse(this.x, GROUND_Y + 2, (this.mounted ? 46 : 20) * (1 - lift * 0.4), 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (this.mounted && !this.dead) {
      this.drawRiding(ctx, t);
      return;
    }
    ctx.save();
    ctx.translate(this.x, this.y);
    if (this.dead) {
      ctx.translate(0, -35);
      ctx.rotate(this.rot);
      ctx.translate(0, 35);
    }
    let pose;
    if (this.sliding) pose = slidePose();
    else if (!this.onGround && !this.dead) pose = airPose(this.vy);
    else pose = runPose(this.phase);
    drawFigure(ctx, pose, this.style, t);
    ctx.restore();
  }

  // Riding a yak: the yak (drawn facing right) with the runner sitting on its back.
  drawRiding(ctx, t) {
    const bob = this.onGround ? Math.abs(Math.sin(this.phase * 0.8)) * -3 : 0;
    ctx.save();
    ctx.translate(this.x, this.y + bob);
    ctx.scale(-1, 1);
    drawYak(ctx, -52, -62, 96, 62, t);
    ctx.restore();
    ctx.save();
    ctx.translate(this.x + 4, this.y + bob - 12);
    drawFigure(ctx, ridePose(), this.style, t);
    ctx.restore();
  }
}

// Poses are in local coordinates: (0, 0) is between the feet on the ground, +x is forward.
function legFrom(hip, swing, bend) {
  const knee = [hip[0] + 17 * Math.sin(swing), hip[1] + 17 * Math.cos(swing)];
  const shin = swing - bend;
  const foot = [knee[0] + 18 * Math.sin(shin), knee[1] + 18 * Math.cos(shin)];
  return [knee, foot];
}

function armFrom(shoulder, swing) {
  const elbow = [shoulder[0] + 13 * Math.sin(swing), shoulder[1] + 13 * Math.cos(swing)];
  const fore = swing + 1.4;
  const hand = [elbow[0] + 11 * Math.sin(fore), elbow[1] + 11 * Math.cos(fore)];
  return [elbow, hand];
}

function runPose(p) {
  const bob = -Math.abs(Math.cos(p)) * 2;
  const hip = [0, -34 + bob];
  const shoulder = [5, -58 + bob];
  const legs = [0, Math.PI].map((o) => {
    const a = Math.sin(p + o) * 0.85;
    const bend = 0.25 + 1.1 * Math.max(0, Math.cos(p + o));
    return legFrom(hip, a, bend);
  });
  const arms = [0, Math.PI].map((o) => armFrom(shoulder, -Math.sin(p + o) * 0.9));
  return { hip, shoulder, head: [9, -68 + bob], legs, arms };
}

function airPose(vy) {
  const rising = vy < 0;
  const hip = [0, -36];
  const shoulder = [5, -60];
  return {
    hip,
    shoulder,
    head: [9, -70],
    legs: [legFrom(hip, rising ? 1.0 : 0.6, 1.6), legFrom(hip, -0.3, 1.2)],
    arms: [armFrom(shoulder, -0.9), armFrom(shoulder, 1.4)],
  };
}

function ridePose() {
  const hip = [0, -34];
  const shoulder = [4, -58];
  return {
    hip,
    shoulder,
    head: [8, -68],
    legs: [[[12, -26], [9, -12]], [[9, -28], [5, -14]]],
    arms: [[[14, -48], [24, -44]], [[12, -50], [22, -46]]],
  };
}

function slidePose() {
  return {
    hip: [0, -12],
    shoulder: [-14, -30],
    head: [-18, -39],
    legs: [[[14, -9], [31, -4]], [[12, -13], [27, -10]]],
    arms: [[[-24, -20], [-28, -6]], [[-6, -24], [6, -28]]],
  };
}

function stroke(ctx, pts, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
}

function drawLeg(ctx, hip, [knee, foot], skin, st) {
  if (st.pants) {
    stroke(ctx, [hip, knee, foot], st.pants, 8);
  } else {
    stroke(ctx, [hip, knee, foot], skin, 7);
    const mid = [hip[0] + (knee[0] - hip[0]) * 0.55, hip[1] + (knee[1] - hip[1]) * 0.55];
    stroke(ctx, [hip, mid], st.shorts, 10);
  }
  ctx.fillStyle = st.shoe;
  ctx.beginPath();
  ctx.ellipse(foot[0] + 3, foot[1], 6, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHat(ctx, hx, hy, st, t) {
  const c = st.hatColor;
  switch (st.hat) {
    case 'topi': // dhaka topi
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(hx - 8, hy - 3);
      ctx.lineTo(hx + 8, hy - 5);
      ctx.lineTo(hx + 6, hy - 14);
      ctx.lineTo(hx - 7, hy - 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f1c40f';
      ctx.fillRect(hx - 3, hy - 10, 2, 2);
      ctx.fillRect(hx + 2, hy - 11, 2, 2);
      break;
    case 'beanie': // knitted hat with a bobble
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(hx, hy - 3, 8.5, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#d63031';
      ctx.fillRect(hx - 8.5, hy - 4, 17, 3);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(hx - 1, hy - 13, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'gurkha': // slouch hat, brim pinned up on one side
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(hx, hy - 5, 14, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(hx, hy - 8, 8, 6, 0, Math.PI, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(hx - 13, hy - 5);
      ctx.lineTo(hx - 12, hy - 14);
      ctx.lineTo(hx - 7, hy - 7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2d2d2d';
      ctx.fillRect(hx - 8, hy - 7, 16, 2);
      break;
    case 'bun': // matted hair tied up, with a tilak on the forehead
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(hx, hy - 3, 8.5, Math.PI, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hx - 1, hy - 13, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d63031';
      ctx.fillRect(hx + 4, hy - 4, 1.6, 4);
      break;
    case 'crown': // gilded dance headdress
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(hx - 8, hy - 4);
      ctx.lineTo(hx - 7, hy - 15);
      ctx.lineTo(hx - 3, hy - 9);
      ctx.lineTo(hx, hy - 18);
      ctx.lineTo(hx + 3, hy - 9);
      ctx.lineTo(hx + 7, hy - 15);
      ctx.lineTo(hx + 8, hy - 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d63031';
      ctx.beginPath();
      ctx.arc(hx, hy - 8, 1.8, 0, Math.PI * 2);
      ctx.fill();
      // Long ribbon fluttering behind.
      ctx.strokeStyle = '#d63031';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hx - 7, hy - 6);
      ctx.quadraticCurveTo(hx - 16, hy - 4 + Math.sin(t * 12) * 3, hx - 22, hy + 2);
      ctx.stroke();
      break;
  }
}

function drawFigure(ctx, pose, st, t = 0) {
  const { hip, shoulder, head, legs, arms } = pose;
  ctx.save();
  if (st.scale && st.scale !== 1) ctx.scale(st.scale, st.scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  stroke(ctx, [shoulder, ...arms[1]], st.extra === 'yeti' ? st.skinBack : st.skinBack, st.extra === 'yeti' ? 8 : 6);
  drawLeg(ctx, hip, legs[1], st.skinBack, st.pants ? { ...st, pants: shadeOf(st.pants) } : st);

  if (st.pack) {
    const bx = (hip[0] + shoulder[0]) / 2 - 9;
    const by = (hip[1] + shoulder[1]) / 2 - 4;
    ctx.fillStyle = st.pack;
    ctx.beginPath();
    ctx.ellipse(bx, by, 7, 11, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  if (st.extra === 'skirt' || st.extra === 'lakhey') {
    // Flared dance skirt with a gold hem, swaying with the stride.
    const sway = Math.sin(t * 10) * 2;
    ctx.fillStyle = st.shirt;
    ctx.beginPath();
    ctx.moveTo(hip[0] - 6, hip[1] - 6);
    ctx.lineTo(hip[0] + 6, hip[1] - 6);
    ctx.lineTo(hip[0] + 14 + sway, hip[1] + 14);
    ctx.lineTo(hip[0] - 14 + sway, hip[1] + 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e0aa3e';
    ctx.fillRect(hip[0] - 14 + sway, hip[1] + 11, 28, 3);
  }

  stroke(ctx, [hip, shoulder], st.shirt, st.torsoW || 14);
  if (st.extra === 'khukuri') {
    // Khukuri in its sheath at the belt.
    ctx.strokeStyle = '#3e2723';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hip[0] - 8, hip[1] - 6);
    ctx.quadraticCurveTo(hip[0] - 14, hip[1] + 2, hip[0] - 10, hip[1] + 8);
    ctx.stroke();
  }
  drawLeg(ctx, hip, legs[0], st.skin, st);

  const [hx, hy] = head;
  if (st.extra === 'lakhey') {
    drawLakhey(ctx, hx, hy, st, t);
    stroke(ctx, [shoulder, ...arms[0]], st.skin, 6);
    ctx.restore();
    return;
  }
  ctx.fillStyle = st.skin;
  ctx.beginPath();
  ctx.arc(hx, hy, st.extra === 'yeti' ? 10 : 8, 0, Math.PI * 2);
  ctx.fill();
  if (st.extra === 'yeti') {
    // Shaggy fur tufts and a blue-grey face.
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = Math.PI + (i / 4) * Math.PI;
      ctx.moveTo(hx + Math.cos(a) * 9, hy + Math.sin(a) * 9);
      ctx.lineTo(hx + Math.cos(a) * 14, hy + Math.sin(a) * 13);
      ctx.lineTo(hx + Math.cos(a + 0.3) * 9, hy + Math.sin(a + 0.3) * 9);
    }
    ctx.fill();
    ctx.fillStyle = '#7f9fb5';
    ctx.beginPath();
    ctx.ellipse(hx + 4, hy + 1, 5.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (st.extra === 'beard') {
    ctx.fillStyle = '#e8e4dc';
    ctx.beginPath();
    ctx.moveTo(hx - 2, hy + 3);
    ctx.lineTo(hx + 8, hy + 2);
    ctx.lineTo(hx + 2, hy + 16);
    ctx.closePath();
    ctx.fill();
  }
  drawHat(ctx, hx, hy, st, t);
  ctx.fillStyle = '#1b1b1b';
  ctx.beginPath();
  ctx.arc(hx + 4, hy - 1, 1.3, 0, Math.PI * 2);
  ctx.fill();

  stroke(ctx, [shoulder, ...arms[0]], st.skin, st.extra === 'yeti' ? 8 : 6);
  ctx.restore();
}

// Lakhey: a big red demon mask with bulging eyes and fangs, under a long wild mane.
function drawLakhey(ctx, hx, hy, st, t) {
  // Mane streaming back, swaying as he dances.
  ctx.fillStyle = st.mane;
  ctx.beginPath();
  ctx.moveTo(hx + 4, hy - 13);
  for (let i = 0; i <= 6; i++) {
    const a = i / 6;
    const sway = Math.sin(t * 11 + i * 0.9) * 3;
    ctx.lineTo(hx - 12 - a * 14 + sway * 0.4, hy - 12 + a * 30 + sway);
    ctx.lineTo(hx - 6 - a * 10, hy - 8 + a * 26);
  }
  ctx.lineTo(hx - 2, hy + 12);
  ctx.closePath();
  ctx.fill();
  // Mask.
  ctx.fillStyle = st.mask;
  ctx.beginPath();
  ctx.ellipse(hx + 1, hy, 10, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Gold crown band and hair tuft on top.
  ctx.fillStyle = '#e0aa3e';
  ctx.fillRect(hx - 8, hy - 11, 17, 3);
  ctx.fillStyle = st.mane;
  ctx.beginPath();
  ctx.ellipse(hx, hy - 13, 8, 3.5, 0, Math.PI, 0);
  ctx.fill();
  // Bulging eye, brow and nostril.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(hx + 5, hy - 2, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1b1b1b';
  ctx.beginPath();
  ctx.arc(hx + 6, hy - 2, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1b1b1b';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(hx + 1, hy - 6.5);
  ctx.lineTo(hx + 9, hy - 5);
  ctx.stroke();
  // Grinning mouth with fangs.
  ctx.fillStyle = '#5b0f0f';
  ctx.beginPath();
  ctx.ellipse(hx + 6, hy + 5, 4.5, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(hx + 3, hy + 3);
  ctx.lineTo(hx + 4.5, hy + 8);
  ctx.lineTo(hx + 5.5, hy + 3);
  ctx.moveTo(hx + 7.5, hy + 3);
  ctx.lineTo(hx + 8.8, hy + 8);
  ctx.lineTo(hx + 10, hy + 3);
  ctx.fill();
}

// Slightly darker version of a #rrggbb colour, for the far leg.
function shadeOf(hex) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.round(v * 0.8);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// Draws a character standing in place, for the character select screen.
export function drawCharacterPreview(ctx, style, x, groundY, phase, scale = 1) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 20, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  drawFigure(ctx, runPose(phase), style, phase / 6);
  ctx.restore();
}
