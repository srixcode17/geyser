import { Game, GAME_STATES } from './game.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const titleScreen = document.getElementById('title-screen');
const startButton = document.getElementById('start-button');

const game = new Game();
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
}

function gameLoop(timestamp) {
  const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.1) : 0;
  lastTime = timestamp;

  game.update(dt);
  game.render(ctx, canvas.clientWidth, canvas.clientHeight);

  requestAnimationFrame(gameLoop);
}

startButton.addEventListener('click', () => {
  game.start();
  syncUI();
});

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
syncUI();
requestAnimationFrame(gameLoop);
