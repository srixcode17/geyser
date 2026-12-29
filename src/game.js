import { Renderer } from './renderer.js';
import { HUD } from './hud.js';
import { Reflector } from './entities/reflector.js';
import { Receiver } from './entities/receiver.js';
import { SteamVent } from './entities/steam-vent.js';
import { Geyser } from './entities/geyser.js';
import { computeSolarBeam } from './physics.js';
import { LEVEL_1_CALM_BASIN } from './level.js';

export const GAME_STATES = Object.freeze({
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  WIN: 'WIN',
  LOSE: 'LOSE',
});

export class Game {
  constructor(level = LEVEL_1_CALM_BASIN) {
    this.level = level;
    this.state = GAME_STATES.MENU;
    this.elapsedTime = 0;
    this.renderer = new Renderer();
    this.hud = new HUD();
    this.reflector = new Reflector({ angle: level.reflector.initialAngle });
    this.receiver = new Receiver({
      radius: level.receiver.radius,
      maxEnergy: level.receiver.maxEnergy,
      chargeRate: level.receiver.chargeRate,
      coolRate: level.receiver.coolRate,
    });
    this.vents = level.vents.map((v) => new SteamVent(v));
    this.geysers = (level.geysers || []).map((g) => new Geyser(g));
    this.sunPos = { x: 0, y: 0 };
    this.beamState = null;

    this.pressure = level.pressure.initial;
    this.criticalPressure = level.pressure.critical;
    this.basePressureRate = level.pressure.baseRate;
    this.surgePressureRate = level.pressure.surgeRate;
    this.isGeyserSurge = false;
    this.tutorialStep = 0;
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
    this.receiver.reset();
    this.reflector.setTargetAngle(this.level.reflector.initialAngle);
    this.reflector.angle = this.level.reflector.initialAngle;
    this.pressure = this.level.pressure.initial;
    this.isGeyserSurge = false;
    this.tutorialStep = 0;
    for (const vent of this.vents) {
      vent.reset();
    }
    for (const geyser of this.geysers) {
      geyser.reset();
    }
    this.setState(GAME_STATES.PLAYING);
  }

  resetToMenu() {
    this.setState(GAME_STATES.MENU);
  }

  updateLayout(width, height) {
    const floorY = height * 0.82;
    this.reflector.setPosition(
      width * this.level.reflector.xRatio,
      floorY + this.level.reflector.yOffset
    );
    this.sunPos = {
      x: width * this.level.sun.xRatio,
      y: height * this.level.sun.yRatio,
    };
    this.receiver.setPosition(
      width * this.level.receiver.xRatio,
      floorY + this.level.receiver.yOffset
    );

    for (let i = 0; i < this.vents.length; i++) {
      const cfg = this.level.vents[i];
      this.vents[i].setPosition(width * cfg.xRatio, floorY + cfg.yOffset);
    }

    for (let i = 0; i < this.geysers.length; i++) {
      const cfg = this.level.geysers[i];
      this.geysers[i].setPosition(width * cfg.xRatio, floorY + cfg.yOffset);
    }

    this.#updateBeam();
  }

  activateVent(index) {
    if (this.state !== GAME_STATES.PLAYING) {
      return false;
    }
    const vent = this.vents[index];
    if (!vent) {
      return false;
    }
    const released = vent.activate();
    if (released > 0) {
      this.pressure = Math.max(0, this.pressure - released);
      if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
      }
      return true;
    }
    return false;
  }

  activateReadyVent() {
    for (let i = 0; i < this.vents.length; i++) {
      if (this.vents[i].isReady) {
        return this.activateVent(i);
      }
    }
    return false;
  }

  #updateBeam() {
    const hazards = this.geysers.map((g) => g.getHazardBox()).filter(Boolean);
    this.beamState = computeSolarBeam({
      sunPos: this.sunPos,
      reflectorPos: { x: this.reflector.x, y: this.reflector.y },
      reflectorAngle: this.reflector.angle,
      receiverPos: { x: this.receiver.x, y: this.receiver.y },
      receiverRadius: this.receiver.radius,
      hazards,
    });
  }

  update(dt, inputDirection = 0) {
    if (this.state === GAME_STATES.PLAYING) {
      this.elapsedTime += dt;
      this.reflector.update(dt, inputDirection);
      this.#updateBeam();
      this.receiver.update(dt, Boolean(this.beamState?.isHit));

      for (const vent of this.vents) {
        vent.update(dt);
      }
      for (const geyser of this.geysers) {
        geyser.update(dt);
      }

      // Periodic geyser surge increases pressure buildup rate
      this.isGeyserSurge = Math.sin(this.elapsedTime * 0.65) > 0.55;
      const rate = this.isGeyserSurge ? this.surgePressureRate : this.basePressureRate;
      this.pressure = Math.min(this.criticalPressure, this.pressure + rate * dt);
      this.hud.update(dt, this.pressure);

      if (this.receiver.isCompleted) {
        this.setState(GAME_STATES.WIN);
        return;
      }

      if (this.pressure >= this.criticalPressure) {
        this.setState(GAME_STATES.LOSE);
      }

      this.#updateTutorial();
    }
  }

  #updateTutorial() {
    if (
      this.tutorialStep === 0 &&
      Math.abs(this.reflector.angle - this.level.reflector.initialAngle) > 0.08
    ) {
      this.tutorialStep = 1;
    } else if (
      this.tutorialStep === 1 &&
      (this.beamState?.isHit || (this.beamState?.alignment ?? 0) > 0.75)
    ) {
      this.tutorialStep = 2;
    }
  }

  getTutorialPrompt() {
    switch (this.tutorialStep) {
      case 0:
        return 'Step 1/4: Tilt the reflector using A / D, Arrow Keys, or Mouse Drag.';
      case 1:
        return 'Step 2/4: Aim the glowing amber beam onto the solar receiver tower.';
      case 2:
        return 'Step 3/4: Press 1, Space, or click the Steam Vent to release pressure.';
      default:
        return 'Step 4/4: Keep the beam on the receiver until it reaches 100% charge.';
    }
  }

  render(ctx, width, height) {
    this.renderer.render(
      ctx,
      width,
      height,
      this.state,
      this.elapsedTime,
      this.reflector,
      this.beamState,
      this.receiver,
      this.vents,
      this.geysers
    );

    if (this.state === GAME_STATES.PLAYING) {
      this.hud.render(ctx, width, height, {
        criticalPressure: this.criticalPressure,
        isGeyserSurge: this.isGeyserSurge,
        receiverProgress: this.receiver.progress,
        reflectorAngle: this.reflector.angle,
        levelName: this.level.name,
        elapsedTime: this.elapsedTime,
        vents: this.vents,
        tutorialPrompt: this.getTutorialPrompt(),
      });
    }
  }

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
