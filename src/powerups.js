// Power-ups:
//   momo   - Momo rush: a few seconds of extra speed, smashing straight through obstacles
//   yak    - Yak ride: ride a yak for a while and trample anything in your way
//   flag   - Prayer-flag magnet: coins fly to you
//   oxygen - Sherpa oxygen: an extra life, used up automatically when you would crash
export const POWERUPS = {
  momo: { name: 'Momo rush!', duration: 3.5, weight: 3 },
  yak: { name: 'Yak ride!', duration: 8, weight: 2 },
  flag: { name: 'Prayer-flag magnet!', duration: 10, weight: 3 },
  oxygen: { name: '+1 Sherpa oxygen', duration: 0, weight: 2 },
};

const MAX_OXYGEN = 2;
const GRACE_AFTER = 1.2; // seconds of safety after a rush or ride ends, so you don't land in something
const BOOST_SPEED = 0.6; // momo rush adds 60% speed

export class PowerState {
  constructor() {
    this.durationScale = 1; // the sadhu's perk makes power-ups last longer
    this.reset();
  }

  reset() {
    this.timers = { momo: 0, yak: 0, flag: 0 };
    this.oxygen = 0;
    this.grace = 0;
    this.boost = 0;
  }

  activate(id) {
    if (id === 'oxygen') this.oxygen = Math.min(MAX_OXYGEN, this.oxygen + 1);
    else this.timers[id] = this.duration(id);
  }

  // Returns the ids of timed power-ups that ran out this step.
  update(dt) {
    const ended = [];
    for (const id of Object.keys(this.timers)) {
      if (this.timers[id] <= 0) continue;
      this.timers[id] -= dt;
      if (this.timers[id] <= 0) {
        this.timers[id] = 0;
        ended.push(id);
        if (id !== 'flag') this.grace = Math.max(this.grace, GRACE_AFTER);
      }
    }
    if (this.grace > 0) this.grace -= dt;
    const target = this.timers.momo > 0 ? 1 : 0;
    this.boost += Math.sign(target - this.boost) * Math.min(Math.abs(target - this.boost), dt * 3);
    return ended;
  }

  // Which power-up to offer next: skip ones already running, and oxygen once the tank is full.
  pick(rng) {
    const ids = Object.keys(POWERUPS).filter((id) => (id === 'oxygen' ? this.oxygen < MAX_OXYGEN : !(this.timers[id] > 0)));
    const total = ids.reduce((s, id) => s + POWERUPS[id].weight, 0);
    let r = rng() * total;
    for (const id of ids) {
      r -= POWERUPS[id].weight;
      if (r < 0) return id;
    }
    return ids[ids.length - 1] || 'flag';
  }

  duration(id) {
    return POWERUPS[id].duration * this.durationScale;
  }

  consumeOxygen() {
    if (this.oxygen <= 0) return false;
    this.oxygen--;
    this.grace = 1.5;
    return true;
  }

  get smashing() {
    return this.timers.momo > 0 || this.timers.yak > 0;
  }

  get invincible() {
    return this.smashing || this.grace > 0;
  }

  get riding() {
    return this.timers.yak > 0;
  }

  get magnet() {
    return this.timers.flag > 0;
  }

  get speedMult() {
    return 1 + BOOST_SPEED * this.boost;
  }

  // For the HUD: active timed power-ups with the fraction of time left.
  active() {
    return Object.keys(this.timers)
      .filter((id) => this.timers[id] > 0)
      .map((id) => ({ id, left: this.timers[id] / this.duration(id) }));
  }
}
