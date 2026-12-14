// Game state machine: MENU -> PLAYING <-> PAUSED, PLAYING -> DYING -> OVER -> PLAYING.
// From the menu: CHARACTERS (pick / unlock a runner) and RECORDS (top runs).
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
import { CHARACTERS, getCharacter } from './characters.js';
import { ACHIEVEMENTS, getAchievement } from './achievements.js';

export const STATE = {
  MENU: 'menu',
  CHARACTERS: 'characters',
  RECORDS: 'records',
  AWARDS: 'awards',
  LAPCLEAR: 'lapclear', // the route is complete: congratulate, then carry on faster
  PLAYING: 'playing',
  PAUSED: 'paused',
  DYING: 'dying',
  OVER: 'over',
};
const MENU_STATES = [STATE.MENU, STATE.CHARACTERS, STATE.RECORDS, STATE.AWARDS];
const REGION_AWARDS = { pokhara: 'lakeside', mustang: 'forbidden-kingdom', everest: 'base-camp' };
const MAX_RECORDS = 10;
const TUTORIAL = {
  LOW: 'Tap / Space to jump!',
  HIGH: 'Swipe down / ↓ to slide!',
  GAP: 'Jump over the gap!',
};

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
    this.coinValue = 1;
    this.applyCharacter();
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
    this.ui.setRecords(this.save.scores);
    this.refreshAchievements();
    this.setState(STATE.MENU);
  }

  refreshAchievements() {
    this.ui.setAchievements(ACHIEVEMENTS.map((a) => ({ ...a, earned: this.save.achievements.includes(a.id) })));
  }

  // Earns an achievement (once) and banks its coin reward straight away. Not in ?start= debug runs.
  award(id) {
    if (DEBUG.startMeters || this.save.achievements.includes(id)) return;
    const a = getAchievement(id);
    if (!a) return;
    this.save.achievements.push(id);
    this.save.coins += a.reward;
    writeSave(this.save);
    this.ui.achievement(a);
    this.sound.play('achievement');
    this.refreshAchievements();
    this.refreshPlaces();
    this.refreshCharacters();
  }

  get inMenus() {
    return MENU_STATES.includes(this.state);
  }

  get character() {
    return getCharacter(this.save.selected);
  }

  // Applies the selected character's look and perk.
  applyCharacter() {
    const c = this.character;
    this.player.style = c.style;
    this.player.canDoubleJump = c.id === 'lakhey';
    this.power.durationScale = c.id === 'sadhu' ? 1.5 : 1;
    this.effects.fogScale = c.id === 'sherpa' ? 0.35 : 1;
    this.coinValue = c.id === 'yeti' ? 2 : 1;
    this.refreshCharacters();
  }

  refreshCharacters() {
    this.ui.setCharacters(
      CHARACTERS.map((c) => ({
        ...c,
        unlocked: this.save.characters.includes(c.id),
        selected: c.id === this.save.selected,
        affordable: this.save.coins >= c.price,
      })),
      this.save.coins,
      this.character,
    );
  }

  // Select an unlocked character, or buy a locked one with banked coins.
  chooseCharacter(id) {
    const c = getCharacter(id);
    if (c.id !== id) return false;
    if (!this.save.characters.includes(id)) {
      if (this.save.coins < c.price) return false;
      this.save.coins -= c.price;
      this.save.characters.push(id);
      this.sound.play('unlock');
      this.award('new-face');
      if (CHARACTERS.every((ch) => this.save.characters.includes(ch.id))) this.award('full-cast');
    } else {
      this.sound.play('click');
    }
    this.save.selected = id;
    writeSave(this.save);
    this.applyCharacter();
    this.refreshPlaces();
    return true;
  }

  openScreen(name) {
    this.sound.unlock();
    if (!this.inMenus) return;
    if (name === 'characters') this.refreshCharacters();
    const target = { characters: STATE.CHARACTERS, records: STATE.RECORDS, awards: STATE.AWARDS }[name] || STATE.MENU;
    this.setState(target);
  }

  // Back to the title screen with a fresh scene behind it.
  toMenu() {
    this.player.reset();
    this.meters = 0;
    this.regions.reset(0);
    this.obstacles.reset(CONFIG.baseSpeed);
    this.effects.reset();
    this.pickups.reset();
    this.power.reset();
    this.hud.clear();
    this.shake = 0;
    this.setState(STATE.MENU);
  }

  // Pause menu: end the run here, keeping what was collected.
  quitRun() {
    if (this.state !== STATE.PAUSED) return;
    this.bankRun();
    this.toMenu();
  }

  // Lap-complete screen: carry on into the next, faster lap.
  continueLap() {
    if (this.state !== STATE.LAPCLEAR || this.stateT < 0.6) return;
    this.obstacles.clearAhead(this.player.x, this.speed);
    this.power.grace = Math.max(this.power.grace, 1);
    this.setState(STATE.PLAYING);
  }

  // Lap-complete screen: stop here and take the result.
  endAtLapClear() {
    if (this.state === STATE.LAPCLEAR && this.stateT >= 0.6) this.gameOver();
  }

  lapClear() {
    const lap = this.regions.lap;
    this.ui.setLapClear({
      lap,
      meters: Math.floor(this.meters),
      coins: this.runCoins,
      faster: Math.round(CONFIG.lapSpeedBonus * lap * 100),
    });
    this.sound.play('lapclear');
    this.setState(STATE.LAPCLEAR);
  }

  retry() {
    if (this.state === STATE.OVER || this.inMenus) this.start();
  }

  resize(pixelW, pixelH, k) {
    this.k = k;
    this.bg.resize(pixelW, pixelH, k);
  }

  setState(s) {
    this.state = s;
    this.stateT = 0;
    const overlay =
      { menu: 'menu', characters: 'characters', records: 'records', awards: 'awards', lapclear: 'lapclear', paused: 'paused', over: 'gameover' }[s] ||
      null;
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
    if (this.character.id === 'gurkha') this.power.oxygen = 1;
    this.player.mounted = false;
    this.hinted = {};
    this.runCoins = 0;
    this.momoSmash = 0;
    this.rideSmash = 0;
    this.magnetCoins = 0;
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
      case STATE.CHARACTERS:
      case STATE.RECORDS:
      case STATE.AWARDS:
        if (action === 'pause') this.setState(STATE.MENU);
        break;
      case STATE.LAPCLEAR:
        // A longer delay than the buttons: the player was probably mid-tap when this appeared.
        if (action === 'jump' && this.stateT > 1) this.continueLap();
        break;
      case STATE.PLAYING:
        if (action === 'slide' && this.player.mounted) break;
        if (action === 'jump') {
          if (this.player.jump()) this.sound.play(this.player.jumps === 2 ? 'jump2' : 'jump');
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
    // Crossing back into Kathmandu mid-run means the whole route is done (not a ?start= jump onto lap 2).
    const lapDone = lap > 0 && this.regions.index === 0 && this.state === STATE.PLAYING && this.meters - this.runStart > 1;
    this.hud.showBanner(region, lap);
    if (!lapDone) this.sound.play(lap > 0 && this.regions.index === 0 ? 'lap' : 'region');
    if (REGION_AWARDS[region.id]) this.award(REGION_AWARDS[region.id]);
    // Each region hides one souvenir per lap, somewhere in its middle stretch.
    this.souvenirAt = this.meters + 250 + this.rng() * 450;
    if (!DEBUG.startMeters && !this.save.regions.includes(region.id)) {
      this.save.regions.push(region.id);
      writeSave(this.save);
      this.refreshPlaces();
    }
    if (lapDone) {
      this.award('across-nepal');
      if (lap >= 2) this.award('faster-still');
      this.lapClear();
    }
  }

  collectPower(id) {
    if (id === 'momo') this.momoSmash = 0;
    if (id === 'yak') this.rideSmash = 0;
    if (id === 'flag') this.magnetCoins = 0;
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
    this.award('souvenir');
    if (new Set([...this.save.souvenirs, ...this.runSouvenirs]).size >= REGIONS.length) this.award('collector');
    this.hud.toast(`Souvenir: ${region ? region.souvenirName : item.id}!`, '#ffd75a');
    this.sound.play('souvenir');
  }

  collectCoin() {
    this.runCoins += this.coinValue;
    this.coinStreak = this.time - this.lastCoinT < 0.45 ? this.coinStreak + 1 : 0;
    this.lastCoinT = this.time;
    this.sound.play('coin', this.coinStreak);
    if (this.runCoins >= 100) this.award('pocketful');
    if (this.coinStreak + 1 >= 25) this.award('coin-streak');
    if (this.power.magnet && ++this.magnetCoins >= 40) this.award('magnet');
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
        if (this.power.riding) {
          if (++this.rideSmash >= 8) this.award('yak-attack');
        } else if (++this.momoSmash >= 5) this.award('momo-power');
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
      this.award('close-call');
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

  // Banks coins and souvenirs, records the run and updates the best. Debug runs (?start=) don't count.
  bankRun() {
    const score = Math.floor(this.meters);
    const result = { score, isNew: false, rank: 0 };
    if (DEBUG.startMeters) return result;
    this.save.coins += this.runCoins;
    this.save.stats.runs++;
    this.save.stats.coinsEarned += this.runCoins;
    for (const id of this.runSouvenirs) if (!this.save.souvenirs.includes(id)) this.save.souvenirs.push(id);
    if (score > this.best) {
      this.best = score;
      this.save.best = score;
      result.isNew = true;
    }
    if (score >= 50 || this.runCoins > 0) {
      const record = { m: score, coins: this.runCoins, region: this.regions.current.id, char: this.save.selected, at: Date.now() };
      const scores = [...this.save.scores, record].sort((a, b) => b.m - a.m || b.coins - a.coins);
      const rank = scores.indexOf(record) + 1;
      this.save.scores = scores.slice(0, MAX_RECORDS);
      if (rank <= MAX_RECORDS) result.rank = rank;
    }
    if (score >= 300) this.save.tutorialDone = true;
    writeSave(this.save);
    if (this.save.stats.coinsEarned >= 3000) this.award('savings');
    if (this.save.stats.runs >= 25) this.award('regular');
    this.refreshPlaces();
    this.refreshCharacters();
    this.ui.setRecords(this.save.scores);
    this.ui.setBest(this.best);
    return result;
  }

  gameOver() {
    const { score, isNew, rank } = this.bankRun();
    if (isNew) this.sound.play('newbest');
    const names = this.runSouvenirs.map((id) => REGIONS.find((r) => r.collectible === id)?.souvenirName || id);
    this.ui.setResult(score, this.best, isNew, this.regions.current.name, this.runCoins, names, rank);
    this.setState(STATE.OVER);
  }

  // First runs: a hint the first time each kind of obstacle comes into view.
  tutorialHints() {
    if (this.save.tutorialDone || DEBUG.startMeters) return;
    for (const o of this.obstacles.active) {
      const kind = o.def.kind;
      if (this.hinted[kind] || o.x > this.player.x + this.speed * 1.1) continue;
      this.hinted[kind] = true;
      this.hud.toast(TUTORIAL[kind], '#9fd3ff');
    }
    if (Object.keys(TUTORIAL).every((k) => this.hinted[k])) {
      this.save.tutorialDone = true;
      writeSave(this.save);
    }
  }

  update(dt) {
    this.stateT += dt;
    if (this.state === STATE.PAUSED || this.state === STATE.LAPCLEAR) return;
    this.time += dt;
    this.hud.update(dt);
    if (this.shake > 0) this.shake -= dt;

    switch (this.state) {
      case STATE.MENU:
      case STATE.CHARACTERS:
      case STATE.RECORDS: {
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
        const target = this.targetSpeed();
        this.speed = Math.min(target * this.power.speedMult, Math.max(target, CONFIG.boostMaxSpeed));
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
        this.tutorialHints();
        if (this.meters - this.runStart >= 100) this.award('first-steps');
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
    const playing = this.state === STATE.PLAYING || this.state === STATE.PAUSED || this.state === STATE.LAPCLEAR;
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
    if (!this.inMenus) this.pickups.draw(ctx, this.time);
    if (this.state !== STATE.OVER) this.drawRunner(ctx);
    this.effects.draw(ctx);
    if (!this.inMenus) this.hud.draw(ctx, this);
    if (DEBUG.enabled) drawDebug(ctx, this, fps);
  }
}
