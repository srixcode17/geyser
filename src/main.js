import { Game, GAME_STATES } from './game.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const titleScreen = document.getElementById('title-screen');
const startButton = document.getElementById('start-button');

const game = new Game();
const keysHeld = new Set();
let isPointerDragging = false;
let lastTime = 0;

function syncUI() {
  const showMenu = game.state === GAME_STATES.MENU;
  titleScreen.classList.toggle('is-hidden', !showMenu);
}

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  game.updateLayout(width, height);
}

function getKeyboardDirection() {
  const left = keysHeld.has('KeyA') || keysHeld.has('ArrowLeft');
  const right = keysHeld.has('KeyD') || keysHeld.has('ArrowRight');
  return (right ? 1 : 0) - (left ? 1 : 0);
}

function aimReflectorAtPointer(clientX, clientY) {
  if (game.state !== GAME_STATES.PLAYING) {
    return;
  }
  const rect = canvas.getBoundingClientRect();
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  const dx = x - game.reflector.x;
  const dy = y - game.reflector.y;
  const angle = Math.atan2(dy, dx) + Math.PI / 2;
  game.reflector.setTargetAngle(angle);
}

function gameLoop(timestamp) {
  const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.1) : 0;
  lastTime = timestamp;

  game.update(dt, getKeyboardDirection());
  game.render(ctx, canvas.clientWidth, canvas.clientHeight);

  requestAnimationFrame(gameLoop);
}

window.addEventListener('keydown', (event) => {
  if (['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
    keysHeld.add(event.code);
  }
});

window.addEventListener('keyup', (event) => {
  keysHeld.delete(event.code);
});

canvas.addEventListener('pointerdown', (event) => {
  if (game.state !== GAME_STATES.PLAYING) {
    return;
  }
  isPointerDragging = true;
  aimReflectorAtPointer(event.clientX, event.clientY);
});

window.addEventListener('pointermove', (event) => {
  if (!isPointerDragging) {
    return;
  }
  aimReflectorAtPointer(event.clientX, event.clientY);
});

window.addEventListener('pointerup', () => {
  isPointerDragging = false;
});

startButton.addEventListener('click', () => {
  game.start();
  syncUI();
});

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
syncUI();
requestAnimationFrame(gameLoop);
