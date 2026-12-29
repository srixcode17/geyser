import { Game, GAME_STATES } from './game.js';
import { LEVELS } from './level.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const titleScreen = document.getElementById('title-screen');
const startButton = document.getElementById('start-button');
const endScreen = document.getElementById('end-screen');
const endSubtitle = document.getElementById('end-subtitle');
const endTitle = document.getElementById('end-title');
const nextLevelButton = document.getElementById('next-level-button');
const replayButton = document.getElementById('replay-button');
const menuButton = document.getElementById('menu-button');
const muteButton = document.getElementById('mute-button');

const game = new Game();
const keysHeld = new Set();
let isPointerDragging = false;
let lastTime = 0;

function syncUI() {
  const showMenu = game.state === GAME_STATES.MENU;
  const showEnd = game.state === GAME_STATES.WIN || game.state === GAME_STATES.LOSE;
  titleScreen.classList.toggle('is-hidden', !showMenu);
  endScreen.classList.toggle('is-hidden', !showEnd);

  if (showEnd) {
    if (game.state === GAME_STATES.WIN) {
      endSubtitle.textContent = `${game.level.name} — Complete`;
      endTitle.textContent =
        game.level.id === 2 ? 'Twin Geyser Stabilized' : 'Basin Stabilized';
    } else if (game.loseReason === 'time') {
      endSubtitle.textContent = `${game.level.name} — Timer Expired`;
      endTitle.textContent = 'Time Expired';
    } else {
      endSubtitle.textContent = `${game.level.name} — Critical Redline`;
      endTitle.textContent = 'Pressure Overload';
    }
    const hasNext = game.state === GAME_STATES.WIN && game.level.id < LEVELS.length;
    nextLevelButton.classList.toggle('is-hidden', !hasNext);
  }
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

  const prevState = game.state;
  game.update(dt, getKeyboardDirection());
  if (game.state !== prevState) {
    syncUI();
  }
  game.render(ctx, canvas.clientWidth, canvas.clientHeight);

  requestAnimationFrame(gameLoop);
}

window.addEventListener('keydown', (event) => {
  if (['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
    keysHeld.add(event.code);
  }
  if (event.code === 'F3' || event.code === 'Backquote') {
    event.preventDefault();
    game.toggleDebug();
  }
  if (event.code === 'KeyM') {
    const muted = game.audio.toggleMute();
    muteButton.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
  }
  if (event.code === 'KeyR' && game.state !== GAME_STATES.MENU) {
    game.start();
    syncUI();
  }
  game.audio.unlock();
  if (game.state === GAME_STATES.PLAYING) {
    if (event.code === 'Tab') {
      event.preventDefault();
      game.switchReflector();
    }
    if (event.code === 'Digit1') game.activateVent(0);
    if (event.code === 'Digit2') game.activateVent(1);
    if (event.code === 'Digit3') game.activateVent(2);
    if (event.code === 'Space') {
      event.preventDefault();
      game.activateReadyVent();
    }
  }
});

window.addEventListener('keyup', (event) => {
  keysHeld.delete(event.code);
});

canvas.addEventListener('pointerdown', (event) => {
  if (game.state !== GAME_STATES.PLAYING) {
    return;
  }
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  // Check if player clicked a steam vent
  for (let i = 0; i < game.vents.length; i++) {
    const v = game.vents[i];
    if (Math.abs(x - v.x) <= v.width * 0.8 && Math.abs(y - v.y) <= 26) {
      game.activateVent(i);
      return;
    }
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
  game.audio.unlock();
  game.start();
  syncUI();
});

muteButton.addEventListener('click', () => {
  game.audio.unlock();
  const muted = game.audio.toggleMute();
  muteButton.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
});

nextLevelButton.addEventListener('click', () => {
  const nextIndex = LEVELS.findIndex((l) => l.id === game.level.id) + 1;
  if (nextIndex < LEVELS.length) {
    game.loadLevel(LEVELS[nextIndex]);
    game.start();
    syncUI();
  }
});

replayButton.addEventListener('click', () => {
  game.start();
  syncUI();
});

menuButton.addEventListener('click', () => {
  game.resetToMenu();
  syncUI();
});

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
syncUI();
requestAnimationFrame(gameLoop);
