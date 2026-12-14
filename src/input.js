// Turns keyboard and touch/mouse input into game actions: 'jump', 'slide', 'pause'.
//   Keyboard: Space / ↑ / W / Enter = jump, ↓ / S = slide (hold to keep sliding), P / Esc = pause, M = mute
//   Touch / mouse: tap = jump, swipe down = slide
const JUMP_KEYS = ['Space', 'ArrowUp', 'KeyW', 'Enter'];
const SLIDE_KEYS = ['ArrowDown', 'KeyS'];
const PAUSE_KEYS = ['KeyP', 'Escape'];
const MUTE_KEYS = ['KeyM'];
const SWIPE_PX = 30;

export class Input {
  constructor(target, onAction) {
    this.onAction = onAction;
    this.slideHeld = false;
    this.track = null;

    window.addEventListener('keydown', (e) => this.key(e, true));
    window.addEventListener('keyup', (e) => this.key(e, false));
    target.addEventListener('pointerdown', (e) => this.down(e));
    window.addEventListener('pointermove', (e) => this.move(e));
    window.addEventListener('pointerup', (e) => this.up(e));
    window.addEventListener('pointercancel', (e) => this.up(e));
    target.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  key(e, down) {
    const k = e.code;
    // Let a focused button (keyboard navigation in menus) handle Space / Enter itself.
    if ((k === 'Space' || k === 'Enter') && e.target.closest && e.target.closest('button')) return;
    if (JUMP_KEYS.includes(k)) {
      e.preventDefault();
      if (down && !e.repeat) this.onAction('jump');
    } else if (SLIDE_KEYS.includes(k)) {
      e.preventDefault();
      this.slideHeld = down;
      if (down && !e.repeat) this.onAction('slide');
    } else if (PAUSE_KEYS.includes(k)) {
      if (down && !e.repeat) this.onAction('pause');
    } else if (MUTE_KEYS.includes(k)) {
      if (down && !e.repeat) this.onAction('mute');
    }
  }

  down(e) {
    if (e.target.closest('button, a')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    this.track = { id: e.pointerId, x: e.clientX, y: e.clientY, swiped: false };
    // Jump right away for responsiveness; a swipe down that follows turns it into a fast drop + slide.
    this.onAction('jump');
  }

  move(e) {
    const t = this.track;
    if (!t || t.id !== e.pointerId || t.swiped) return;
    const dx = e.clientX - t.x;
    const dy = e.clientY - t.y;
    if (dy > SWIPE_PX && dy > Math.abs(dx)) {
      t.swiped = true;
      this.onAction('slide');
    }
  }

  up(e) {
    if (this.track && this.track.id === e.pointerId) this.track = null;
  }
}
