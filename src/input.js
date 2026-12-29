import { GAME_STATES } from './game.js';

export class InputManager {
  constructor({ canvas, game, onStateChange, onMuteToggle }) {
    this.canvas = canvas;
    this.game = game;
    this.onStateChange = onStateChange;
    this.onMuteToggle = onMuteToggle;
    this.keysHeld = new Set();
    this.isPointerDragging = false;

    this.#bindEvents();
  }

  getReflectorDirection() {
    if (this.game.state !== GAME_STATES.PLAYING) {
      return 0;
    }
    const left = this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft');
    const right = this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight');
    return (right ? 1 : 0) - (left ? 1 : 0);
  }

  clearKeys() {
    this.keysHeld.clear();
    this.isPointerDragging = false;
  }

  handleKeyDown(code, preventDefault = () => {}) {
    if (['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      this.keysHeld.add(code);
    }

    if (code === 'F3' || code === 'Backquote') {
      preventDefault();
      this.game.toggleDebug();
    }

    if (code === 'KeyM') {
      const muted = this.game.audio.toggleMute();
      this.onMuteToggle?.(muted);
    }

    if (
      (code === 'Escape' || code === 'KeyP') &&
      (this.game.state === GAME_STATES.PLAYING || this.game.state === GAME_STATES.PAUSED)
    ) {
      this.clearKeys();
      this.game.togglePause();
      this.onStateChange?.();
      return;
    }

    if (code === 'KeyR' && this.game.state !== GAME_STATES.MENU) {
      this.clearKeys();
      this.game.start();
      this.onStateChange?.();
      return;
    }

    if (this.game.state !== GAME_STATES.PLAYING) {
      return;
    }

    if (code === 'Tab') {
      preventDefault();
      this.game.switchReflector();
    } else if (code === 'Digit1') {
      this.game.activateVent(0);
    } else if (code === 'Digit2') {
      this.game.activateVent(1);
    } else if (code === 'Digit3') {
      this.game.activateVent(2);
    } else if (code === 'Space') {
      preventDefault();
      this.game.activateReadyVent();
    }
  }

  handleKeyUp(code) {
    this.keysHeld.delete(code);
  }

  handlePointerDown(x, y) {
    if (this.game.state !== GAME_STATES.PLAYING) {
      return;
    }

    // 1. Check steam vents first for responsive activation
    for (let i = 0; i < this.game.vents.length; i++) {
      const v = this.game.vents[i];
      if (Math.abs(x - v.x) <= v.width * 0.85 && Math.abs(y - v.y) <= 28) {
        this.game.activateVent(i);
        return;
      }
    }

    // 2. Check if clicking near a reflector to select it
    for (let i = 0; i < this.game.reflectors.length; i++) {
      const r = this.game.reflectors[i];
      if (Math.hypot(x - r.x, y - r.y) <= 48) {
        this.game.switchReflector(i);
        break;
      }
    }

    this.isPointerDragging = true;
    this.aimAt(x, y);
  }

  handlePointerMove(x, y) {
    if (!this.isPointerDragging || this.game.state !== GAME_STATES.PLAYING) {
      return;
    }
    this.aimAt(x, y);
  }

  handlePointerUp() {
    this.isPointerDragging = false;
  }

  aimAt(x, y) {
    const dx = x - this.game.reflector.x;
    const dy = y - this.game.reflector.y;
    const angle = Math.atan2(dy, dx) + Math.PI / 2;
    this.game.reflector.setTargetAngle(angle);
  }

  #toCanvasCoords(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const screenX = clientX - rect.left;
    const screenY = clientY - rect.top;
    return this.game.screenToWorld(
      screenX,
      screenY,
      this.canvas.clientWidth,
      this.canvas.clientHeight
    );
  }

  #bindEvents() {
    if (typeof window === 'undefined' || !this.canvas) {
      return;
    }

    window.addEventListener('keydown', (event) => {
      this.game.audio.unlock();
      this.handleKeyDown(event.code, () => event.preventDefault());
    });

    window.addEventListener('keyup', (event) => {
      this.handleKeyUp(event.code);
    });

    window.addEventListener('blur', () => {
      this.clearKeys();
    });

    this.canvas.addEventListener('pointerdown', (event) => {
      this.game.audio.unlock();
      const { x, y } = this.#toCanvasCoords(event.clientX, event.clientY);
      this.handlePointerDown(x, y);
    });

    window.addEventListener('pointermove', (event) => {
      const { x, y } = this.#toCanvasCoords(event.clientX, event.clientY);
      this.handlePointerMove(x, y);
    });

    window.addEventListener('pointerup', () => {
      this.handlePointerUp();
    });
  }
}
