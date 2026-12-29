import { Game, GAME_STATES } from './game.js';
import { LEVELS } from './level.js';
import { InputManager } from './input.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const titleScreen = document.getElementById('title-screen');
const startButton = document.getElementById('start-button');
const pauseScreen = document.getElementById('pause-screen');
const resumeButton = document.getElementById('resume-button');
const pauseRestartButton = document.getElementById('pause-restart-button');
const pauseMenuButton = document.getElementById('pause-menu-button');
const endScreen = document.getElementById('end-screen');
const endSubtitle = document.getElementById('end-subtitle');
const endTitle = document.getElementById('end-title');
const nextLevelButton = document.getElementById('next-level-button');
const replayButton = document.getElementById('replay-button');
const menuButton = document.getElementById('menu-button');
const muteButton = document.getElementById('mute-button');

const game = new Game();
let lastTime = 0;

const input = new InputManager({
  canvas,
  game,
  onStateChange: syncUI,
  onMuteToggle: (muted) => {
    muteButton.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
  },
});

function syncUI() {
  const showMenu = game.state === GAME_STATES.MENU;
  const showPause = game.state === GAME_STATES.PAUSED;
  const showEnd = game.state === GAME_STATES.WIN || game.state === GAME_STATES.LOSE;
  titleScreen.classList.toggle('is-hidden', !showMenu);
  pauseScreen.classList.toggle('is-hidden', !showPause);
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
}

function gameLoop(timestamp) {
  const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.1) : 0;
  lastTime = timestamp;

  const prevState = game.state;
  game.update(dt, input.getReflectorDirection());
  if (game.state !== prevState) {
    syncUI();
  }
  game.render(ctx, canvas.clientWidth, canvas.clientHeight);

  requestAnimationFrame(gameLoop);
}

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

resumeButton.addEventListener('click', () => {
  game.resume();
  syncUI();
});

pauseRestartButton.addEventListener('click', () => {
  game.start();
  syncUI();
});

pauseMenuButton.addEventListener('click', () => {
  game.resetToMenu();
  syncUI();
});

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
syncUI();
requestAnimationFrame(gameLoop);
