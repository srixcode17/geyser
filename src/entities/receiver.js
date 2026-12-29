export class Receiver {
  constructor({
    x = 0,
    y = 0,
    radius = 22,
    maxEnergy = 100,
    chargeRate = 32,
    coolRate = 14,
  } = {}) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.maxEnergy = maxEnergy;
    this.chargeRate = chargeRate;
    this.coolRate = coolRate;
    this.energy = 0;
    this.isCharging = false;
    this.isCompleted = false;
  }

  setPosition(x, y) {
    this.x = x;
    this.y = y;
  }

  reset() {
    this.energy = 0;
    this.isCharging = false;
    this.isCompleted = false;
  }

  get progress() {
    return this.maxEnergy > 0 ? this.energy / this.maxEnergy : 0;
  }

  update(dt, isHit) {
    if (!Number.isFinite(dt) || dt < 0) {
      return;
    }
    if (this.isCompleted) {
      this.energy = this.maxEnergy;
      this.isCharging = false;
      return;
    }

    if (isHit) {
      this.isCharging = true;
      this.energy = Math.max(0, Math.min(this.maxEnergy, this.energy + this.chargeRate * dt));
      if (this.energy >= this.maxEnergy) {
        this.isCompleted = true;
        this.isCharging = false;
      }
      return;
    }

    this.isCharging = false;
    this.energy = Math.max(0, Math.min(this.maxEnergy, this.energy - this.coolRate * dt));
  }
}
