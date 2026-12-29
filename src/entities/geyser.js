export const GEYSER_STATES = Object.freeze({
  IDLE: 'IDLE',
  WARNING: 'WARNING',
  ERUPTING: 'ERUPTING',
  COOLING: 'COOLING',
});

export class Geyser {
  constructor({
    x = 0,
    y = 0,
    width = 44,
    plumeHeight = 240,
    idleDuration = 7.0,
    warningDuration = 2.5,
    eruptDuration = 2.5,
    coolingDuration = 2.0,
    initialDelay = 0,
  } = {}) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.plumeHeight = plumeHeight;
    this.idleDuration = idleDuration;
    this.warningDuration = warningDuration;
    this.eruptDuration = eruptDuration;
    this.coolingDuration = coolingDuration;
    this.initialDelay = initialDelay;

    this.state = GEYSER_STATES.IDLE;
    this.stateTimer = initialDelay;
  }

  setPosition(x, y) {
    this.x = x;
    this.y = y;
  }

  reset() {
    this.state = GEYSER_STATES.IDLE;
    this.stateTimer = this.initialDelay;
  }

  get isErupting() {
    return this.state === GEYSER_STATES.ERUPTING;
  }

  get isWarning() {
    return this.state === GEYSER_STATES.WARNING;
  }

  getHazardBox() {
    if (!this.isErupting) {
      return null;
    }
    return {
      x: this.x - this.width / 2,
      y: this.y - this.plumeHeight,
      width: this.width,
      height: this.plumeHeight,
    };
  }

  update(dt) {
    this.stateTimer += dt;

    switch (this.state) {
      case GEYSER_STATES.IDLE:
        if (this.stateTimer >= this.idleDuration) {
          this.stateTimer -= this.idleDuration;
          this.state = GEYSER_STATES.WARNING;
        }
        break;
      case GEYSER_STATES.WARNING:
        if (this.stateTimer >= this.warningDuration) {
          this.stateTimer -= this.warningDuration;
          this.state = GEYSER_STATES.ERUPTING;
        }
        break;
      case GEYSER_STATES.ERUPTING:
        if (this.stateTimer >= this.eruptDuration) {
          this.stateTimer -= this.eruptDuration;
          this.state = GEYSER_STATES.COOLING;
        }
        break;
      case GEYSER_STATES.COOLING:
        if (this.stateTimer >= this.coolingDuration) {
          this.stateTimer -= this.coolingDuration;
          this.state = GEYSER_STATES.IDLE;
        }
        break;
    }
  }
}
