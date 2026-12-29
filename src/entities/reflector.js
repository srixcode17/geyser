export class Reflector {
  constructor({
    x = 0,
    y = 0,
    angle = -0.45,
    minAngle = -1.25,
    maxAngle = 0.35,
    angularSpeed = 1.8,
    smoothing = 14,
  } = {}) {
    this.x = x;
    this.y = y;
    this.minAngle = minAngle;
    this.maxAngle = maxAngle;
    this.angularSpeed = angularSpeed;
    this.smoothing = smoothing;
    this.angle = this.clampAngle(angle);
    this.targetAngle = this.angle;
  }

  setPosition(x, y) {
    this.x = x;
    this.y = y;
  }

  clampAngle(angle) {
    return Math.max(this.minAngle, Math.min(this.maxAngle, angle));
  }

  setTargetAngle(angle) {
    this.targetAngle = this.clampAngle(angle);
  }

  rotateBy(delta) {
    this.setTargetAngle(this.targetAngle + delta);
  }

  update(dt, inputDirection = 0) {
    if (inputDirection !== 0) {
      this.rotateBy(inputDirection * this.angularSpeed * dt);
    }

    const diff = this.targetAngle - this.angle;
    if (Math.abs(diff) < 0.0005) {
      this.angle = this.targetAngle;
      return;
    }

    const blend = 1 - Math.exp(-this.smoothing * dt);
    this.angle = this.clampAngle(this.angle + diff * blend);
  }
}
