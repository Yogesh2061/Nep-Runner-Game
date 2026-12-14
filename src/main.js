// Entry point: sets up the canvas, the DOM overlays, input and the game loop.
import { W, H } from './util.js';
import { Game } from './game.js';
import { Input } from './input.js';
import { FpsCounter } from './debug.js';
import { REGIONS } from './regions.js';
import { getCharacter } from './characters.js';
import { drawCharacterPreview } from './player.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage');
const canvas = $('game');
const ctx = canvas.getContext('2d');
const sessionStart = Date.now();
const previews = []; // { canvas, style } for the character select screen
const toastQueue = [];

function showToast() {
  const a = toastQueue[0];
  const el = $('toast');
  if (!a) {
    el.classList.add('hidden');
    return;
  }
  el.innerHTML = '<span class="star">★</span><span><b></b><small></small></span><span class="reward"></span>';
  el.querySelector('b').textContent = a.name;
  el.querySelector('small').textContent = a.desc;
  el.querySelector('.reward').textContent = `+${a.reward} coins`;
  // Restart the entry animation.
  el.classList.add('hidden');
  void el.offsetWidth;
  el.classList.remove('hidden');
  setTimeout(() => {
    toastQueue.shift();
    showToast();
  }, 2800);
}

const ui = {
  show(name) {
    for (const id of ['menu', 'gameover', 'paused', 'characters', 'records', 'awards', 'lapclear']) {
      $(id).classList.toggle('hidden', id !== name);
    }
  },
  setBest(best) {
    document.querySelectorAll('[data-best]').forEach((n) => (n.textContent = best));
  },
  setResult(score, best, isNew, regionName, coins, souvenirs, rank = 0) {
    $('go-rank').textContent = rank && !isNew ? `· #${rank} on your records` : '';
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
  setCharacters(list, coins, current) {
    $('char-coins').textContent = coins;
    $('menu-char').textContent = current.name;
    const ul = $('char-list');
    if (!ul.children.length) {
      previews.length = 0;
      for (const c of list) {
        const li = document.createElement('li');
        li.dataset.id = c.id;
        const cv = document.createElement('canvas');
        previews.push({ canvas: cv, style: c.style });
        const name = document.createElement('div');
        name.className = 'name';
        const nameNe = document.createElement('small');
        nameNe.lang = 'ne';
        nameNe.textContent = c.nameNe;
        name.append(c.name, nameNe);
        const perk = document.createElement('div');
        perk.className = 'perk';
        perk.textContent = c.perk;
        const btn = document.createElement('button');
        btn.className = 'btn';
        btn.dataset.do = 'choose';
        btn.dataset.id = c.id;
        li.append(cv, name, perk, btn);
        ul.append(li);
      }
    }
    for (const c of list) {
      const li = ul.querySelector(`li[data-id="${c.id}"]`);
      const btn = li.querySelector('button');
      li.classList.toggle('selected', c.selected);
      li.classList.toggle('locked', !c.unlocked);
      btn.textContent = c.selected ? 'Running' : c.unlocked ? 'Choose' : `Unlock · ${c.price} coins`;
      btn.disabled = !c.selected && !c.unlocked && !c.affordable;
    }
  },
  setRecords(scores) {
    const latest = scores.reduce((m, r) => Math.max(m, r.at || 0), 0);
    $('records-body').replaceChildren(
      ...scores.map((r, i) => {
        const tr = document.createElement('tr');
        if (r.at === latest && latest >= sessionStart) tr.className = 'latest';
        const region = REGIONS.find((g) => g.id === r.region);
        const date = r.at ? new Date(r.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : '';
        for (const text of [i + 1, `${r.m} m`, region ? region.name : '', getCharacter(r.char).name, r.coins, date]) {
          const td = document.createElement('td');
          td.textContent = text;
          tr.append(td);
        }
        return tr;
      }),
    );
    $('records-empty').classList.toggle('hidden', scores.length > 0);
    document.querySelector('#records table').classList.toggle('hidden', scores.length === 0);
  },
  setLapClear({ lap, meters, coins, faster }) {
    $('lc-title').textContent = lap === 1 ? 'Congratulations!' : `Route complete × ${lap}!`;
    $('lc-text').textContent =
      lap === 1
        ? 'You ran all the way across Nepal, from Kathmandu to Everest Base Camp.'
        : `You've crossed Nepal ${lap} times in one run. Incredible legs!`;
    $('lc-distance').textContent = meters;
    $('lc-coins').textContent = coins;
    $('lc-ask').textContent = `Can you complete it again at +${faster}% speed?`;
  },
  setAchievements(list) {
    $('awards-count').textContent = `${list.filter((a) => a.earned).length} / ${list.length}`;
    $('awards-list').replaceChildren(
      ...list.map((a) => {
        const li = document.createElement('li');
        if (a.earned) li.className = 'earned';
        li.innerHTML = '<span class="star">★</span><span class="name"></span><span class="reward"></span>';
        const name = li.querySelector('.name');
        name.textContent = a.name;
        const desc = document.createElement('span');
        desc.className = 'desc';
        desc.textContent = a.desc;
        name.append(desc);
        li.querySelector('.reward').textContent = `+${a.reward}`;
        return li;
      }),
    );
  },
  // Achievement pop-ups, one at a time.
  achievement(a) {
    toastQueue.push(a);
    if (toastQueue.length === 1) showToast();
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

// Menu buttons (data-do="...").
stage.addEventListener('click', (e) => {
  // composedPath, not closest(): the mute button replaces its icon on click, detaching the target.
  const btn = e.composedPath().find((n) => n.tagName === 'BUTTON');
  if (!btn) return;
  // Mouse / touch clicks shouldn't leave focus on a button, or Space would press it again later.
  if (e.detail > 0) btn.blur();
  switch (btn.dataset.do) {
    case 'play':
      game.retry();
      break;
    case 'characters':
    case 'records':
    case 'awards':
      game.openScreen(btn.dataset.do);
      break;
    case 'continue':
      game.continueLap();
      break;
    case 'endrun':
      game.endAtLapClear();
      break;
    case 'menu':
      if (game.state === 'over') game.toMenu();
      else game.openScreen('menu');
      break;
    case 'resume':
      game.onAction('pause');
      break;
    case 'quit':
      game.quitRun();
      break;
    case 'choose':
      game.chooseCharacter(btn.dataset.id);
      break;
  }
});

// Animated previews on the character select screen.
function drawPreviews(t) {
  for (const p of previews) {
    const cv = p.canvas;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(cv.clientWidth * dpr);
    const h = Math.round(cv.clientHeight * dpr);
    if (!w || !h) continue;
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, w, h);
    const k = w / 90; // logical preview size 90 x 106
    c.setTransform(k, 0, 0, k, 0, 0);
    drawCharacterPreview(c, p.style, 44, 106 * 0.7, t * 9, 0.78);
  }
}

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
  if (game.state === 'characters') drawPreviews(now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Small hook for automated testing and debugging from the console.
window.__nep = game;
