import { Renderer } from './renderer.js';
import { HUD } from './hud.js';
import { AudioManager } from './audio.js';
import { Reflector } from './entities/reflector.js';
import { Receiver } from './entities/receiver.js';
import { SteamVent } from './entities/steam-vent.js';
import { Geyser } from './entities/geyser.js';
import { computeSolarBeam } from './physics.js';
import { LEVEL_1_CALM_BASIN, LEVELS } from './level.js';

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 720;

export const GAME_STATES = Object.freeze({
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  WIN: 'WIN',
  LOSE: 'LOSE',
});

export class Game {
  constructor(level = LEVEL_1_CALM_BASIN) {
    this.state = GAME_STATES.MENU;
    this.elapsedTime = 0;
    this.renderer = new Renderer();
    this.hud = new HUD();
    this.audio = new AudioManager();
    this.sunPos = { x: 0, y: 0 };
    this.debugMode = false;
    this.loadLevel(level);
    this.updateLayout();
  }

  getViewportTransform(canvasWidth, canvasHeight) {
    const scale = Math.min(canvasWidth / WORLD_WIDTH, canvasHeight / WORLD_HEIGHT);
    const offsetX = (canvasWidth - WORLD_WIDTH * scale) / 2;
    const offsetY = (canvasHeight - WORLD_HEIGHT * scale) / 2;
    return { scale, offsetX, offsetY };
  }

  screenToWorld(screenX, screenY, canvasWidth, canvasHeight) {
    const { scale, offsetX, offsetY } = this.getViewportTransform(
      canvasWidth,
      canvasHeight
    );
    return {
      x: (screenX - offsetX) / scale,
      y: (screenY - offsetY) / scale,
    };
  }

  toggleDebug() {
    this.debugMode = !this.debugMode;
  }

  loadLevel(level) {
    this.level = level;
    this.reflectors = level.reflectors.map(
      (r) => new Reflector({ angle: r.initialAngle })
    );
    this.activeReflectorIndex = 0;
    this.receivers = level.receivers.map(
      (rc) =>
        new Receiver({
          radius: rc.radius,
          maxEnergy: rc.maxEnergy,
          chargeRate: rc.chargeRate,
          coolRate: rc.coolRate,
        })
    );
    this.vents = level.vents.map((v) => new SteamVent(v));
    this.geysers = (level.geysers || []).map((g) => new Geyser(g));
    this.beamStates = [];

    this.pressure = level.pressure.initial;
    this.criticalPressure = level.pressure.critical;
    this.basePressureRate = level.pressure.baseRate;
    this.surgePressureRate = level.pressure.surgeRate;
    this.isGeyserSurge = false;
    this.tutorialStep = 0;
    this.loseReason = null;

    this.updateLayout();
  }

  get reflector() {
    return this.reflectors[this.activeReflectorIndex] || this.reflectors[0];
  }

  switchReflector(index = null) {
    if (this.reflectors.length <= 1) return;
    if (index !== null && index >= 0 && index < this.reflectors.length) {
      this.activeReflectorIndex = index;
    } else {
      this.activeReflectorIndex =
        (this.activeReflectorIndex + 1) % this.reflectors.length;
    }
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
    for (const rc of this.receivers) {
      rc.reset();
    }
    for (let i = 0; i < this.reflectors.length; i++) {
      const initAngle = this.level.reflectors[i].initialAngle;
      this.reflectors[i].setTargetAngle(initAngle);
      this.reflectors[i].angle = initAngle;
    }
    this.activeReflectorIndex = 0;
    this.elapsedTime = 0;
    this.pressure = this.level.pressure.initial;
    this.hud.displayedPressure = this.pressure;
    this.isGeyserSurge = false;
    this.tutorialStep = 0;
    this.loseReason = null;
    for (const vent of this.vents) {
      vent.reset();
    }
    for (const geyser of this.geysers) {
      geyser.reset();
    }
    this.#updateBeam();
    this.setState(GAME_STATES.PLAYING);
  }

  resetToMenu() {
    this.loadLevel(LEVEL_1_CALM_BASIN);
    this.setState(GAME_STATES.MENU);
  }

  pause() {
    if (this.state === GAME_STATES.PLAYING) {
      this.setState(GAME_STATES.PAUSED);
    }
  }

  resume() {
    if (this.state === GAME_STATES.PAUSED) {
      this.setState(GAME_STATES.PLAYING);
    }
  }

  togglePause() {
    if (this.state === GAME_STATES.PLAYING) {
      this.pause();
    } else if (this.state === GAME_STATES.PAUSED) {
      this.resume();
    }
  }

  updateLayout() {
    const width = WORLD_WIDTH;
    const height = WORLD_HEIGHT;
    const floorY = height * 0.82;

    this.sunPos = {
      x: width * this.level.sun.xRatio,
      y: height * this.level.sun.yRatio,
    };

    for (let i = 0; i < this.reflectors.length; i++) {
      const cfg = this.level.reflectors[i];
      this.reflectors[i].setPosition(width * cfg.xRatio, floorY + cfg.yOffset);
    }

    for (let i = 0; i < this.receivers.length; i++) {
      const cfg = this.level.receivers[i];
      this.receivers[i].setPosition(width * cfg.xRatio, floorY + cfg.yOffset);
    }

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
      this.audio.playSteamVent();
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
    this.beamStates = [];

    for (const ref of this.reflectors) {
      let bestBeam = null;
      let hitIndex = -1;
      for (let i = 0; i < this.receivers.length; i++) {
        const rc = this.receivers[i];
        const beam = computeSolarBeam({
          sunPos: this.sunPos,
          reflectorPos: { x: ref.x, y: ref.y },
          reflectorAngle: ref.angle,
          receiverPos: { x: rc.x, y: rc.y },
          receiverRadius: rc.radius,
          hazards,
        });
        if (beam.isHit) {
          bestBeam = beam;
          hitIndex = i;
          break;
        }
        if (!bestBeam || beam.alignment > bestBeam.alignment) {
          bestBeam = beam;
        }
      }
      if (bestBeam) {
        bestBeam.hitReceiverIndex = hitIndex;
        this.beamStates.push(bestBeam);
      }
    }
  }

  update(dt, inputDirection = 0) {
    if (this.state === GAME_STATES.PLAYING) {
      this.elapsedTime += dt;
      for (let i = 0; i < this.reflectors.length; i++) {
        const dir = i === this.activeReflectorIndex ? inputDirection : 0;
        const prevAngle = this.reflectors[i].angle;
        this.reflectors[i].update(dt, dir);
        if (Math.abs(this.reflectors[i].angle - prevAngle) > 0.002) {
          this.audio.playReflectorMove();
        }
      }
      this.#updateBeam();

      for (let i = 0; i < this.receivers.length; i++) {
        const isHit = this.beamStates.some((b) => b.isHit && b.hitReceiverIndex === i);
        this.receivers[i].update(dt, isHit);
        if (this.receivers[i].isCharging) {
          this.audio.playReceiverCharge();
        }
      }

      for (const vent of this.vents) {
        vent.update(dt);
      }
      for (const geyser of this.geysers) {
        const wasErupting = geyser.isErupting;
        geyser.update(dt);
        if (!wasErupting && geyser.isErupting) {
          this.audio.playGeyserEruption();
        }
      }

      // Periodic geyser surge increases pressure buildup rate
      this.isGeyserSurge = Math.sin(this.elapsedTime * 0.65) > 0.55;
      const rate = this.isGeyserSurge ? this.surgePressureRate : this.basePressureRate;
      const safeDt = Number.isFinite(dt) && dt > 0 ? dt : 0;
      const nextPressure = this.pressure + rate * safeDt;
      this.pressure = Number.isFinite(nextPressure)
        ? Math.max(0, Math.min(this.criticalPressure, nextPressure))
        : 0;
      this.hud.update(dt, this.pressure);

      if (this.pressure >= this.criticalPressure * 0.75 && this.pressure < this.criticalPressure) {
        this.audio.playPressureWarning();
      }

      if (this.receivers.every((rc) => rc.isCompleted)) {
        this.audio.playVictory();
        this.setState(GAME_STATES.WIN);
        return;
      }

      if (this.level.timeLimit && this.elapsedTime >= this.level.timeLimit) {
        this.loseReason = 'time';
        this.audio.playFailure();
        this.setState(GAME_STATES.LOSE);
        return;
      }

      if (this.pressure >= this.criticalPressure) {
        this.loseReason = 'pressure';
        this.audio.playFailure();
        this.setState(GAME_STATES.LOSE);
      }

      this.#updateTutorial();
    }
  }

  #updateTutorial() {
    if (
      this.tutorialStep === 0 &&
      Math.abs(
        this.reflector.angle -
          this.level.reflectors[this.activeReflectorIndex].initialAngle
      ) > 0.08
    ) {
      this.tutorialStep = 1;
    } else if (
      this.tutorialStep === 1 &&
      this.beamStates.some((b) => b.isHit || b.alignment > 0.75)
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
    const transform = this.getViewportTransform(width, height);
    this.renderer.render(
      ctx,
      width,
      height,
      WORLD_WIDTH,
      WORLD_HEIGHT,
      transform,
      this.state,
      this.elapsedTime,
      this.reflectors,
      this.activeReflectorIndex,
      this.beamStates,
      this.receivers,
      this.vents,
      this.geysers
    );

    if (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.PAUSED) {
      this.hud.render(ctx, width, height, {
        pressure: this.pressure,
        pressureRate: this.isGeyserSurge ? this.surgePressureRate : this.basePressureRate,
        criticalPressure: this.criticalPressure,
        isGeyserSurge: this.isGeyserSurge,
        receivers: this.receivers,
        reflectorAngle: this.reflector.angle,
        levelName: this.level.name,
        elapsedTime: this.elapsedTime,
        timeLimit: this.level.timeLimit,
        vents: this.vents,
        geysers: this.geysers,
        debugMode: this.debugMode,
        tutorialPrompt: this.level.id === 1 ? this.getTutorialPrompt() : null,
      });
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
