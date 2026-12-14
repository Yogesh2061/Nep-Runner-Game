// Sound effects, synthesised live with the Web Audio API: no audio files to download.
// Nepali-flavoured: a shankha (conch) to start, madal drum strokes for jumps and crashes, a singing
// bowl to welcome each region, temple bells for a new best, plus ambient sounds for the obstacles
// (tempo horns, street dogs, yak bells, chanting monks...). There is no background music.

export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.lastAmbient = -1;
  }

  // Must be called from a user gesture (tap / key press) before the browser lets audio play.
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = (this.ctx = new AC());
      this.master = ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.8;
      const comp = ctx.createDynamicsCompressor();
      this.master.connect(comp);
      comp.connect(ctx.destination);
      this.sfx = ctx.createGain();
      this.sfx.gain.value = 0.9;
      this.sfx.connect(this.master);
      const len = ctx.sampleRate;
      this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  get ready() {
    return !!this.ctx && this.ctx.state === 'running' && !this.muted;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.setTargetAtTime(muted ? 0 : 0.8, this.ctx.currentTime, 0.05);
  }

  // ---------- Building blocks ----------

  env(when, attack, peak, dur) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(peak, when + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    return g;
  }

  tone(type, f0, f1, when, dur, peak, dest, attack = 0.004, glide = dur) {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, when);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, when + glide);
    const g = this.env(when, attack, peak, dur);
    o.connect(g);
    g.connect(dest);
    o.start(when);
    o.stop(when + dur + 0.05);
    return o;
  }

  noise(when, dur, peak, dest, type = 'bandpass', freq = 1000, q = 1, freqEnd = null, attack = 0.003) {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noiseBuf;
    s.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, when);
    if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, when + dur);
    f.Q.value = q;
    const g = this.env(when, attack, peak, dur);
    s.connect(f);
    f.connect(g);
    g.connect(dest);
    s.start(when, Math.random() * 0.5);
    s.stop(when + dur + 0.05);
  }

  filter(type, freq, q, dest) {
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    f.connect(dest);
    return f;
  }

  // ---------- Instruments ----------

  madal(stroke, when, vel = 1, dest = this.sfx) {
    switch (stroke) {
      case 'D': // dhin: deep, slightly bending bass head
        this.tone('sine', 165, 82, when, 0.45, 0.9 * vel, dest, 0.003, 0.07);
        this.tone('triangle', 250, 150, when, 0.12, 0.22 * vel, dest, 0.002, 0.04);
        this.noise(when, 0.03, 0.14 * vel, dest, 'bandpass', 900, 1.2);
        break;
      case 't': // ta: bright ringing treble head
        this.tone('triangle', 580, 440, when, 0.17, 0.4 * vel, dest, 0.002, 0.03);
        this.tone('sine', 1160, 900, when, 0.06, 0.1 * vel, dest);
        this.noise(when, 0.035, 0.2 * vel, dest, 'bandpass', 3200, 2);
        break;
      case 'k': // ki: muted slap
        this.noise(when, 0.04, 0.22 * vel, dest, 'bandpass', 2400, 3);
        this.tone('sine', 720, 600, when, 0.05, 0.1 * vel, dest);
        break;
    }
  }


  bowl(when, base = 196, dur = 4.5, peak = 0.18, dest = this.sfx) {
    [[1, 1], [2.71, 0.45], [5.2, 0.18], [8.4, 0.07]].forEach(([r, a], i) => {
      const d = dur / (1 + i * 0.7);
      this.tone('sine', base * r, null, when, d, peak * a, dest, 0.012);
      this.tone('sine', base * r + 1.4, null, when, d, peak * a * 0.6, dest, 0.012); // slow beating shimmer
    });
  }

  bell(when, base = 880, dur = 1.6, peak = 0.12, dest = this.sfx) {
    [[1, 1], [2, 0.5], [2.76, 0.35], [3.6, 0.2], [5.4, 0.12]].forEach(([r, a], i) => {
      this.tone('sine', base * r, null, when, dur / (1 + i * 0.5), peak * a, dest, 0.002);
    });
  }

  yakBell(t) {
    for (let i = 0; i < 2; i++) {
      [1, 1.5, 2.25, 3.1].forEach((m) => this.tone('triangle', 610 * m, null, t + i * 0.28, 0.45, 0.05 / m, this.sfx, 0.002));
    }
  }

  conch(when) {
    const ctx = this.ctx;
    const lp = this.filter('lowpass', 1100, 5, this.sfx);
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(205, when);
    o.frequency.exponentialRampToValueAtTime(233, when + 0.25);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 5.5;
    const depth = ctx.createGain();
    depth.gain.value = 3;
    lfo.connect(depth);
    depth.connect(o.frequency);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.22, when + 0.15);
    g.gain.setValueAtTime(0.22, when + 0.9);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 1.4);
    o.connect(g);
    g.connect(lp);
    o.start(when);
    lfo.start(when);
    o.stop(when + 1.5);
    lfo.stop(when + 1.5);
    this.tone('sine', 116, null, when, 1.3, 0.12, this.sfx, 0.15);
  }

  // ---------- Game sounds ----------

  // arg: for 'coin', the position in the current coin streak (pitch climbs a pentatonic scale).
  play(name, arg = 0) {
    if (!this.ready) return;
    const t = this.ctx.currentTime + 0.01;
    const sfx = this.sfx;
    switch (name) {
      case 'start':
        this.conch(t);
        break;
      case 'jump':
        this.madal('t', t, 0.6, sfx);
        break;
      case 'jump2': // double jump: a quick higher flam
        this.madal('t', t, 0.5, sfx);
        this.madal('k', t + 0.06, 0.45, sfx);
        break;
      case 'unlock':
        this.bell(t, 1320);
        this.bell(t + 0.12, 1760);
        break;
      case 'click':
        this.madal('k', t, 0.35, sfx);
        break;
      case 'slide':
        this.noise(t, 0.28, 0.22, sfx, 'bandpass', 2200, 0.8, 500);
        break;
      case 'crash':
        this.madal('D', t, 1.2, sfx);
        this.noise(t, 0.35, 0.45, sfx, 'lowpass', 900, 0.7, 120);
        this.tone('sine', 120, 40, t, 0.5, 0.45, sfx, 0.003, 0.4);
        this.bowl(t + 0.15, 147, 2.5, 0.07);
        break;
      case 'region':
        this.bowl(t, 196, 4.5, 0.2);
        break;
      case 'achievement':
        this.bell(t, 1175, 1.2, 0.08);
        this.bell(t + 0.1, 1568, 1.4, 0.08);
        break;
      case 'lapclear':
        this.conch(t);
        [784, 988, 1175, 1568].forEach((f, i) => this.bell(t + 0.5 + i * 0.18, f, 1.6, 0.09));
        break;
      case 'lap':
        this.bowl(t, 196, 4.5, 0.2);
        this.bell(t + 0.2, 988, 1.4, 0.08);
        break;
      case 'newbest':
        [988, 1175, 1318].forEach((f, i) => this.bell(t + i * 0.3, f, 1.6, 0.1));
        break;
      case 'coin': {
        const scale = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2];
        const f = 1175 * scale[Math.min(arg, scale.length - 1)];
        this.tone('sine', f, null, t, 0.22, 0.07, sfx, 0.002);
        this.tone('sine', f * 2.76, null, t, 0.08, 0.02, sfx, 0.002);
        break;
      }
      case 'momo': // happy rising arpeggio
        [523, 659, 784, 1047].forEach((f, i) => this.tone('triangle', f, null, t + i * 0.06, 0.18, 0.1, sfx, 0.004));
        break;
      case 'yak':
        this.yakBell(t);
        this.tone('sawtooth', 110, 80, t, 0.5, 0.08, this.filter('lowpass', 500, 1, sfx), 0.05);
        break;
      case 'flag':
        for (let i = 0; i < 8; i++) this.noise(t + i * 0.05, 0.03, 0.08, sfx, 'bandpass', 1400 + Math.random() * 700, 1.5);
        this.bell(t + 0.1, 1318, 1, 0.07);
        break;
      case 'oxygen': // a long breath in, then a bell
        this.noise(t, 0.6, 0.18, sfx, 'bandpass', 700, 0.8, 1800, 0.4);
        this.bell(t + 0.45, 1175, 1.2, 0.07);
        break;
      case 'souvenir':
        [784, 988, 1175, 1568].forEach((f, i) => this.bell(t + i * 0.09, f, 1.6, 0.07));
        break;
      case 'saved': // oxygen used up to survive a crash
        this.madal('D', t, 1, sfx);
        this.noise(t, 0.5, 0.2, sfx, 'bandpass', 500, 1, 1500, 0.02);
        this.bowl(t + 0.05, 262, 2, 0.1);
        break;
      case 'smash': // trampling through an obstacle
        this.madal('D', t, 0.9, sfx);
        this.noise(t, 0.18, 0.3, sfx, 'lowpass', 1200, 0.8, 300);
        break;
      case 'powerdown':
        this.tone('triangle', 784, 523, t, 0.3, 0.07, sfx, 0.005, 0.25);
        break;
      case 'gust':
        this.noise(t, 2.2, 0.2, sfx, 'bandpass', 380, 0.6, 900, 0.6);
        break;
      case 'blizzard':
        this.noise(t, 3.2, 0.24, sfx, 'bandpass', 650, 0.5, 280, 0.9);
        break;
    }
  }

  // Ambient sound for an obstacle coming on screen. Rate-limited so busy stretches don't get noisy.
  ambient(name) {
    if (!name || !this.ready) return;
    const t = this.ctx.currentTime + 0.01;
    if (t - this.lastAmbient < 0.7) return;
    this.lastAmbient = t;
    const sfx = this.sfx;
    const r = Math.random;
    switch (name) {
      case 'horn': { // tempo: two nasal beeps
        const f = this.filter('lowpass', 2000, 1, sfx);
        for (let i = 0; i < 2; i++) {
          this.tone('square', 415, null, t + i * 0.18, 0.13, 0.06, f, 0.005);
          this.tone('square', 523, null, t + i * 0.18, 0.13, 0.05, f, 0.005);
        }
        break;
      }
      case 'bark':
        for (let i = 0; i < 2; i++) {
          this.tone('sawtooth', 340, 170, t + i * 0.2, 0.11, 0.1, sfx, 0.004, 0.09);
          this.noise(t + i * 0.2, 0.08, 0.14, sfx, 'bandpass', 900, 2);
        }
        break;
      case 'buzz': // electrical hum from the fallen wires
        this.tone('sawtooth', 100, null, t, 0.7, 0.035, sfx, 0.08);
        this.tone('square', 50, null, t, 0.7, 0.03, sfx, 0.08);
        break;
      case 'flutter':
        for (let i = 0; i < 7; i++) this.noise(t + i * 0.055, 0.03, 0.1, sfx, 'bandpass', 1300 + r() * 700, 1.5);
        break;
      case 'cycbell':
        for (let i = 0; i < 2; i++) {
          this.tone('sine', 2600, null, t + i * 0.12, 0.3, 0.06, sfx, 0.002);
          this.tone('sine', 3900, null, t + i * 0.12, 0.2, 0.025, sfx, 0.002);
        }
        break;
      case 'whoosh':
        this.noise(t, 0.9, 0.18, sfx, 'bandpass', 300, 1, 1500, 0.35);
        break;
      case 'snort':
        for (let i = 0; i < 2; i++) this.noise(t + i * 0.28, 0.22, 0.28, sfx, 'lowpass', 700, 1, 300, 0.02);
        break;
      case 'trumpet': {
        const f = this.filter('bandpass', 1200, 1, sfx);
        const o = this.tone('sawtooth', 360, 540, t, 0.75, 0.12, f, 0.05, 0.25);
        o.frequency.exponentialRampToValueAtTime(430, t + 0.7);
        break;
      }
      case 'splash':
        this.noise(t, 0.4, 0.2, sfx, 'highpass', 1200, 0.7, null, 0.005);
        break;
      case 'chatter':
        for (let i = 0; i < 5; i++) this.tone('sine', 1200 + r() * 800, 900 + r() * 400, t + i * 0.07, 0.05, 0.05, sfx);
        break;
      case 'om': { // monk chanting a low "om"
        const f = this.ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.Q.value = 3;
        f.frequency.setValueAtTime(520, t);
        f.frequency.exponentialRampToValueAtTime(260, t + 1.1);
        f.connect(sfx);
        this.tone('sawtooth', 110, null, t, 1.3, 0.16, f, 0.15);
        this.tone('sine', 110, null, t, 1.3, 0.05, sfx, 0.15);
        break;
      }
      case 'rumble':
        this.noise(t, 0.9, 0.32, sfx, 'lowpass', 300, 0.8, 80, 0.05);
        this.tone('sine', 60, 40, t, 0.8, 0.18, sfx, 0.05);
        break;
      case 'yakbell':
        this.yakBell(t);
        break;
      case 'crack':
        this.noise(t, 0.05, 0.28, sfx, 'highpass', 2500);
        this.tone('sine', 1800, 250, t + 0.02, 0.18, 0.07, sfx, 0.002, 0.15);
        break;
    }
  }
}
