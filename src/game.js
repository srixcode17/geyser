export const GAME_STATES = Object.freeze({
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  WIN: 'WIN',
  LOSE: 'LOSE',
});

export class Game {
  constructor() {
    this.state = GAME_STATES.MENU;
    this.elapsedTime = 0;
  }

  setState(nextState) {
    if (!Object.values(GAME_STATES).includes(nextState)) {
      throw new Error(`Invalid game state: ${nextState}`);
    }
    this.state = nextState;
    if (nextState === GAME_STATES.PLAYING) {
      this.elapsedTime = 0;
    }
  }

  start() {
    this.setState(GAME_STATES.PLAYING);
  }

  resetToMenu() {
    this.setState(GAME_STATES.MENU);
  }

  update(dt) {
    if (this.state === GAME_STATES.PLAYING) {
      this.elapsedTime += dt;
    }
  }

  render(ctx, width, height) {
    ctx.fillStyle = '#12100e';
    ctx.fillRect(0, 0, width, height);

    this.#drawBackdropGrid(ctx, width, height);

    switch (this.state) {
      case GAME_STATES.MENU:
        this.#drawMenuBackdrop(ctx, width, height);
        break;
      case GAME_STATES.PLAYING:
        this.#drawPlayingPlaceholder(ctx, width, height);
        break;
      case GAME_STATES.WIN:
        this.#drawEndState(ctx, width, height, 'BASIN STABILIZED', '#e6b85c');
        break;
      case GAME_STATES.LOSE:
        this.#drawEndState(ctx, width, height, 'PRESSURE OVERLOAD', '#c95b3b');
        break;
    }
  }

  #drawBackdropGrid(ctx, width, height) {
    ctx.save();
    ctx.strokeStyle = 'rgba(201, 151, 59, 0.08)';
    ctx.lineWidth = 1;
    const step = 48;

    for (let x = 0; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  #drawMenuBackdrop(ctx, width, height) {
    ctx.save();
    ctx.strokeStyle = 'rgba(201, 151, 59, 0.2)';
    ctx.lineWidth = 2;
    const radius = Math.min(width, height) * 0.28;
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  #drawPlayingPlaceholder(ctx, width, height) {
    ctx.save();
    ctx.fillStyle = '#e8e2d5';
    ctx.font = '600 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('GEOTHERMAL BASIN — ACTIVE', width / 2, height / 2 - 12);

    ctx.fillStyle = '#8c8275';
    ctx.font = '15px Georgia, serif';
    ctx.fillText(
      `State: ${this.state} | Elapsed: ${this.elapsedTime.toFixed(1)}s`,
      width / 2,
      height / 2 + 18
    );
    ctx.restore();
  }

  #drawEndState(ctx, width, height, label, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.font = '700 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, width / 2, height / 2);
    ctx.restore();
  }
}
