export class SteamVent {
  constructor({
    id = 0,
    x = 0,
    y = 0,
    width = 36,
    releaseAmount = 22,
    cooldownDuration = 4.5,
  } = {}) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.width = width;
    this.releaseAmount = releaseAmount;
    this.cooldownDuration = cooldownDuration;
    this.cooldownRemaining = 0;
    this.burstTimer = 0;
  }

  setPosition(x, y) {
    this.x = x;
    this.y = y;
  }

  reset() {
    this.cooldownRemaining = 0;
    this.burstTimer = 0;
  }

  get isReady() {
    return this.cooldownRemaining <= 0;
  }

  get cooldownProgress() {
    if (this.cooldownDuration <= 0) {
      return 0;
    }
    return Math.max(0, Math.min(1, this.cooldownRemaining / this.cooldownDuration));
  }

  activate() {
    if (!this.isReady) {
      return 0;
    }
    this.cooldownRemaining = this.cooldownDuration;
    this.burstTimer = 0.65;
    return this.releaseAmount;
  }

  update(dt) {
    if (this.cooldownRemaining > 0) {
      this.cooldownRemaining = Math.max(0, this.cooldownRemaining - dt);
    }
    if (this.burstTimer > 0) {
      this.burstTimer = Math.max(0, this.burstTimer - dt);
    }
  }
}
