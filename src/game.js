// Game state machine: MENU -> PLAYING <-> PAUSED, PLAYING -> DYING -> OVER -> PLAYING.
import { mulberry32 } from './util.js';
import { CONFIG } from './config.js';
import { Player } from './player.js';
import { ObstacleField } from './obstacles.js';
import { REGIONS, RegionManager } from './regions.js';
import { Background } from './background.js';
import { Effects } from './effects.js';
import { Hud } from './hud.js';
import { Sound } from './audio.js';
import { Pickups } from './pickups.js';
import { PowerState, POWERUPS } from './powerups.js';
import { W } from './util.js';
import { loadSave, writeSave } from './storage.js';
import { DEBUG, drawDebug } from './debug.js';

export const STATE = { MENU: 'menu', PLAYING: 'playing', PAUSED: 'paused', DYING: 'dying', OVER: 'over' };

export class Game {
  constructor(ui) {
    this.ui = ui;
    this.input = null;
    this.save = loadSave();
    this.best = this.save.best;
    this.rng = mulberry32(DEBUG.seed ?? (Date.now() >>> 0));
    this.player = new Player();
    this.obstacles = new ObstacleField(this.rng, this.player.x);
    this.regions = new RegionManager(REGIONS);
    this.bg = new Background();
    this.effects = new Effects();
    this.hud = new Hud();
    this.sound = new Sound();
    this.pickups = new Pickups(this.rng);
    this.power = new PowerState();
    this.runCoins = 0;
    this.runSouvenirs = [];
    this.sound.setMuted(this.save.muted);
    this.k = 1;
    this.time = 0;
    this.scroll = 0;
    this.meters = 0;
    this.runStart = 0;
    this.speed = CONFIG.baseSpeed;
    this.shake = 0;
    this.ui.setBest(this.best);
    this.ui.setMuted(this.save.muted);
    this.refreshPlaces();
    this.setState(STATE.MENU);
  }

  resize(pixelW, pixelH, k) {
    this.k = k;
    this.bg.resize(pixelW, pixelH, k);
  }

  setState(s) {
    this.state = s;
    this.stateT = 0;
    const overlay = { menu: 'menu', paused: 'paused', over: 'gameover' }[s] || null;
    this.ui.show(overlay);
    this.ui.setPauseVisible(s === STATE.PLAYING);
  }

  refreshPlaces() {
    this.ui.setPlaces(
      REGIONS.map((r) => ({
        name: r.name,
        reached: this.save.regions.includes(r.id),
        souvenir: this.save.souvenirs.includes(r.collectible),
      })),
    );
    this.ui.setBank(this.save.coins, this.save.souvenirs.length, REGIONS.length);
  }

  // Speed from distance and lap, before any momo boost.
  targetSpeed() {
    const lapSpeed = Math.min(CONFIG.maxSpeed, CONFIG.baseSpeed + CONFIG.speedPerMeter * this.meters);
    return Math.min(CONFIG.hardMaxSpeed, lapSpeed * this.regions.speedMultiplier);
  }

  start() {
    this.player.reset();
    this.runStart = DEBUG.startMeters;
    this.meters = this.runStart;
    this.regions.reset(this.meters);
    this.speed = this.targetSpeed();
    this.obstacles.reset(this.speed);
    this.effects.reset();
    this.pickups.reset();
    this.power.reset();
    this.player.mounted = false;
    this.runCoins = 0;
    this.coinStreak = 0;
    this.lastCoinT = -1;
    this.runSouvenirs = [];
    this.souvenirAt = Infinity;
    this.nextPowerAt = this.runStart + 200 + this.rng() * 120;
    // A welcome row of coins before the first obstacle.
    this.pickups.row(W + 60, W + 60 + 38 * 6);
    this.hud.clear();
    this.shake = 0;
    this.setState(STATE.PLAYING);
    this.sound.play('start');
    if (DEBUG.power && POWERUPS[DEBUG.power]) this.collectPower(DEBUG.power);
  }

  pause() {
    if (this.state === STATE.PLAYING) this.setState(STATE.PAUSED);
  }

  toggleMute() {
    this.save.muted = !this.save.muted;
    this.sound.setMuted(this.save.muted);
    this.ui.setMuted(this.save.muted);
    writeSave(this.save);
  }

  onAction(action) {
    this.sound.unlock();
    if (action === 'mute') {
      this.toggleMute();
      return;
    }
    switch (this.state) {
      case STATE.MENU:
        if (action === 'jump') this.start();
        break;
      case STATE.PLAYING:
        if (action === 'slide' && this.player.mounted) break;
        if (action === 'jump') {
          if (this.player.jump()) this.sound.play('jump');
        } else if (action === 'slide') {
          this.player.slide();
          this.sound.play('slide');
        } else if (action === 'pause') this.pause();
        break;
      case STATE.PAUSED:
        if (action === 'jump' || action === 'pause') this.setState(STATE.PLAYING);
        break;
      case STATE.OVER:
        if (action === 'jump' && this.stateT > CONFIG.retryDelay) this.start();
        break;
    }
  }

  enterRegion() {
    const region = this.regions.current;
    const lap = this.regions.lap;
    this.hud.showBanner(region, lap);
    this.sound.play(lap > 0 && this.regions.index === 0 ? 'lap' : 'region');
    // Each region hides one souvenir per lap, somewhere in its middle stretch.
    this.souvenirAt = this.meters + 250 + this.rng() * 450;
    if (!DEBUG.startMeters && !this.save.regions.includes(region.id)) {
      this.save.regions.push(region.id);
      writeSave(this.save);
      this.refreshPlaces();
    }
  }

  collectPower(id) {
    this.power.activate(id);
    this.hud.toast(POWERUPS[id].name, '#ffe08a');
    this.sound.play(id);
  }

  collectItem(item) {
    if (item.kind === 'power') {
      this.collectPower(item.id);
      return;
    }
    const region = REGIONS.find((r) => r.collectible === item.id);
    this.runSouvenirs.push(item.id);
    this.hud.toast(`Souvenir: ${region ? region.souvenirName : item.id}!`, '#ffd75a');
    this.sound.play('souvenir');
  }

  collectCoin() {
    this.runCoins++;
    this.coinStreak = this.time - this.lastCoinT < 0.45 ? this.coinStreak + 1 : 0;
    this.lastCoinT = this.time;
    this.sound.play('coin', this.coinStreak);
  }

  // Called by the obstacle field each time it spawns an obstacle; places coins and due items.
  placePickups(o, gap) {
    const want = {
      souvenir: this.meters >= this.souvenirAt ? this.regions.current.collectible : null,
      power: !this.power.riding && this.meters >= this.nextPowerAt ? this.power.pick(this.rng) : null,
    };
    const placed = this.pickups.onObstacle(o, gap, this.speed, want);
    if (placed === 'souvenir') this.souvenirAt = Infinity;
    if (placed === 'power') this.nextPowerAt = this.meters + 380 + this.rng() * 250;
  }

  // Something was hit. Power-ups may save the runner; otherwise it's a crash.
  handleHit(o) {
    const gap = o.def.kind === 'GAP';
    if (this.power.smashing) {
      if (gap) o.ghost = true;
      else {
        o.knock();
        this.shake = Math.max(this.shake, 0.12);
        this.sound.play('smash');
      }
    } else if (this.power.grace > 0) {
      o.ghost = true;
    } else if (this.power.consumeOxygen()) {
      o.ghost = true;
      if (gap) {
        // Pop back out of the hole.
        this.player.onGround = false;
        this.player.vy = -720;
      } else {
        o.knock();
      }
      this.shake = 0.2;
      this.hud.toast('Sherpa oxygen saved you!', '#9fd3ff');
      this.sound.play('saved');
    } else {
      this.die();
    }
  }

  die() {
    this.player.die();
    this.shake = 0.35;
    this.sound.play('crash');
    this.setState(STATE.DYING);
  }

  gameOver() {
    const score = Math.floor(this.meters);
    let isNew = false;
    // Bank the coins and souvenirs from this run.
    if (!DEBUG.startMeters) {
      this.save.coins += this.runCoins;
      for (const id of this.runSouvenirs) if (!this.save.souvenirs.includes(id)) this.save.souvenirs.push(id);
      writeSave(this.save);
      this.refreshPlaces();
    }
    if (!DEBUG.startMeters && score > this.best) {
      this.best = score;
      this.save.best = score;
      writeSave(this.save);
      isNew = true;
      this.sound.play('newbest');
    }
    this.ui.setBest(this.best);
    const names = this.runSouvenirs.map((id) => REGIONS.find((r) => r.collectible === id)?.souvenirName || id);
    this.ui.setResult(score, this.best, isNew, this.regions.current.name, this.runCoins, names);
    this.setState(STATE.OVER);
  }

  update(dt) {
    this.stateT += dt;
    if (this.state === STATE.PAUSED) return;
    this.time += dt;
    this.hud.update(dt);
    if (this.shake > 0) this.shake -= dt;

    switch (this.state) {
      case STATE.MENU: {
        // Attract mode: the runner jogs through Kathmandu behind the menu.
        const speed = CONFIG.baseSpeed * 0.6;
        this.scroll += speed * dt;
        this.player.update(dt, speed);
        break;
      }
      case STATE.PLAYING: {
        for (const id of this.power.update(dt)) {
          if (id !== 'flag') this.sound.play('powerdown');
        }
        this.player.mounted = this.power.riding;
        this.speed = this.targetSpeed() * this.power.speedMult;
        const dx = this.speed * dt;
        this.scroll += dx;
        this.meters += dx / CONFIG.pxPerMeter;
        this.regions.update(this.meters);
        if (this.regions.consumeEntered()) this.enterRegion();
        this.effects.update(dt, this.regions.current, this.regions.blend, this.speed);
        for (const e of this.effects.events) this.sound.play(e);
        if (this.input && this.input.slideHeld) this.player.holdSlide();
        this.player.update(dt, this.speed, this.effects.gravityScale);
        this.obstacles.update(
          dt,
          this.speed,
          this.regions.current,
          this.meters - this.runStart,
          (o) => this.sound.ambient(o.def.sound),
          (o, gap) => this.placePickups(o, gap),
        );
        this.pickups.update(dt, dx, this.player.hitbox(), this.power.magnet, () => this.collectCoin(), (it) => this.collectItem(it));
        const hit = this.obstacles.hit(this.player);
        if (hit) this.handleHit(hit);
        break;
      }
      case STATE.DYING:
        this.player.update(dt, 0);
        this.pickups.update(dt, 0, { x: -999, y: -999, w: 0, h: 0 }, false, () => {}, () => {});
        this.effects.update(dt, this.regions.current, this.regions.blend, 0);
        if (this.stateT >= CONFIG.dyingTime) this.gameOver();
        break;
    }
  }

  // The runner plus power-up visuals: momo speed lines, magnet flags, and a flicker while in grace.
  drawRunner(ctx) {
    const p = this.player;
    const playing = this.state === STATE.PLAYING || this.state === STATE.PAUSED;
    if (playing && this.power.boost > 0.05) {
      ctx.strokeStyle = `rgba(255,200,120,${0.6 * this.power.boost})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const y = p.y - 10 - i * 11;
        const len = 40 + ((this.time * 900 + i * 53) % 60);
        ctx.moveTo(p.x - 24, y);
        ctx.lineTo(p.x - 24 - len, y);
      }
      ctx.stroke();
    }
    const flicker = playing && !this.power.smashing && this.power.grace > 0 && Math.floor(this.time * 14) % 2 === 0;
    if (!flicker) p.draw(ctx, this.time);
    if (playing && this.power.magnet) {
      const top = p.hitbox().y - 18;
      const left = this.power.timers.flag < 2.5 && Math.floor(this.time * 8) % 2 === 0;
      if (!left) {
        ctx.strokeStyle = 'rgba(60,60,60,0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.x - 30, top);
        ctx.quadraticCurveTo(p.x, top + 14, p.x + 30, top);
        ctx.stroke();
        const cols = ['#2e6fd8', '#f5f5f0', '#d63031', '#27ae60', '#f1c40f'];
        for (let i = 0; i < 5; i++) {
          const f = (i + 0.5) / 5;
          ctx.fillStyle = cols[i];
          ctx.fillRect(p.x - 30 + f * 60 - 4, top + Math.sin(f * Math.PI) * 7, 8, 10 + Math.sin(this.time * 9 + i) * 2);
        }
      }
    }
  }

  draw(ctx, fps) {
    ctx.setTransform(this.k, 0, 0, this.k, 0, 0);
    if (this.shake > 0) {
      const m = this.shake * 18;
      ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
    }
    this.bg.draw(ctx, this.regions, this.scroll, this.time);
    this.obstacles.draw(ctx, this.time);
    if (this.state !== STATE.MENU) this.pickups.draw(ctx, this.time);
    if (this.state !== STATE.OVER) this.drawRunner(ctx);
    this.effects.draw(ctx);
    if (this.state !== STATE.MENU) this.hud.draw(ctx, this);
    if (DEBUG.enabled) drawDebug(ctx, this, fps);
  }
}
