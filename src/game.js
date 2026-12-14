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
    this.ui.setPlaces(REGIONS.map((r) => ({ name: r.name, reached: this.save.regions.includes(r.id) })));
  }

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
    this.hud.clear();
    this.shake = 0;
    this.setState(STATE.PLAYING);
    this.sound.play('start');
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
    if (!DEBUG.startMeters && !this.save.regions.includes(region.id)) {
      this.save.regions.push(region.id);
      writeSave(this.save);
      this.refreshPlaces();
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
    if (!DEBUG.startMeters && score > this.best) {
      this.best = score;
      this.save.best = score;
      writeSave(this.save);
      isNew = true;
      this.sound.play('newbest');
    }
    this.ui.setBest(this.best);
    this.ui.setResult(score, this.best, isNew, this.regions.current.name);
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
        this.speed = this.targetSpeed();
        const dx = this.speed * dt;
        this.scroll += dx;
        this.meters += dx / CONFIG.pxPerMeter;
        this.regions.update(this.meters);
        if (this.regions.consumeEntered()) this.enterRegion();
        this.effects.update(dt, this.regions.current, this.regions.blend, this.speed);
        for (const e of this.effects.events) this.sound.play(e);
        if (this.input && this.input.slideHeld) this.player.holdSlide();
        this.player.update(dt, this.speed, this.effects.gravityScale);
        this.obstacles.update(dt, this.speed, this.regions.current, this.meters - this.runStart, (o) => this.sound.ambient(o.def.sound));
        if (this.obstacles.hit(this.player)) this.die();
        break;
      }
      case STATE.DYING:
        this.player.update(dt, 0);
        this.effects.update(dt, this.regions.current, this.regions.blend, 0);
        if (this.stateT >= CONFIG.dyingTime) this.gameOver();
        break;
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
    if (this.state !== STATE.OVER) this.player.draw(ctx);
    this.effects.draw(ctx);
    if (this.state !== STATE.MENU) this.hud.draw(ctx, this);
    if (DEBUG.enabled) drawDebug(ctx, this, fps);
  }
}
