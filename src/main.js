// Entry point: sets up the canvas, the DOM overlays, input and the game loop.
import { W, H } from './util.js';
import { Game } from './game.js';
import { Input } from './input.js';
import { FpsCounter } from './debug.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage');
const canvas = $('game');
const ctx = canvas.getContext('2d');

const ui = {
  show(name) {
    for (const id of ['menu', 'gameover', 'paused']) $(id).classList.toggle('hidden', id !== name);
  },
  setBest(best) {
    document.querySelectorAll('[data-best]').forEach((n) => (n.textContent = best));
  },
  setResult(score, best, isNew, regionName, coins, souvenirs) {
    $('go-distance').textContent = score;
    $('go-region').textContent = regionName;
    $('go-new').classList.toggle('hidden', !isNew);
    $('go-coins').textContent = coins;
    $('go-souvenirs').textContent = souvenirs.length ? `Souvenirs: ${souvenirs.join(', ')}` : '';
  },
  setBank(coins, souvenirs, total) {
    $('bank-coins').textContent = coins;
    $('bank-souvenirs').textContent = `${souvenirs} / ${total}`;
  },
  setPauseVisible(visible) {
    $('pauseBtn').classList.toggle('hidden', !visible);
  },
  setMuted(muted) {
    const btn = $('muteBtn');
    const waves = muted
      ? '<path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
      : '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
    btn.innerHTML = `<svg viewBox="0 0 24 24" width="55%" height="55%" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/>${waves}</svg>`;
    btn.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
  },
  setPlaces(places) {
    const list = $('places');
    list.replaceChildren(
      ...places.map((p) => {
        const li = document.createElement('li');
        li.textContent = p.souvenir ? `${p.name} ★` : p.name;
        if (p.reached) li.className = 'reached';
        if (p.souvenir) li.title = 'Souvenir collected';
        return li;
      }),
    );
    $('places-count').textContent = `${places.filter((p) => p.reached).length} / ${places.length}`;
  },
};

const game = new Game(ui);
game.input = new Input(stage, (action) => game.onAction(action));
$('pauseBtn').addEventListener('click', () => game.pause());
$('muteBtn').addEventListener('click', () => game.onAction('mute'));

// Browsers only allow audio after a user gesture; iOS is strictest about which events count.
for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) {
  window.addEventListener(ev, () => game.sound.unlock(), { passive: true });
}

// Fit the 16:9 stage inside the window (letterboxed), rendering at device pixel ratio for sharpness.
function resize() {
  const s = Math.min(window.innerWidth / W, window.innerHeight / H);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = Math.floor(W * s);
  const cssH = Math.floor(H * s);
  stage.style.width = `${cssW}px`;
  stage.style.height = `${cssH}px`;
  stage.style.setProperty('--s', s.toFixed(3));
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  game.resize(canvas.width, canvas.height, canvas.width / W);
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', resize);
resize();

document.addEventListener('visibilitychange', () => {
  if (document.hidden) game.pause();
});
window.addEventListener('blur', () => game.pause());

// Fixed-timestep update (120 Hz) for consistent physics, rendering once per display frame.
const STEP = 1 / 120;
const fps = new FpsCounter();
let acc = 0;
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  fps.tick(dt);
  acc += dt;
  let steps = 0;
  while (acc >= STEP && steps < 12) {
    game.update(STEP);
    acc -= STEP;
    steps++;
  }
  if (steps === 12) acc = 0;
  game.draw(ctx, fps.fps);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Small hook for automated testing and debugging from the console.
window.__nep = game;
