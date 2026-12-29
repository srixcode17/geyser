export const LEVEL_1_CALM_BASIN = Object.freeze({
  id: 1,
  name: 'Level 1: Calm Basin',
  timeLimit: null,
  sun: {
    xRatio: 0.74,
    yRatio: 0.24,
  },
  reflectors: [
    {
      xRatio: 0.21,
      yOffset: -50,
      initialAngle: -0.45,
    },
  ],
  receivers: [
    {
      xRatio: 0.79,
      yOffset: -144,
      radius: 22,
      maxEnergy: 100,
      chargeRate: 30,
      coolRate: 10,
    },
  ],
  vents: [
    {
      id: 1,
      xRatio: 0.5,
      yOffset: -14,
      width: 40,
      releaseAmount: 26,
      cooldownDuration: 4.0,
    },
  ],
  geysers: [
    {
      xRatio: 0.42,
      yOffset: -14,
      width: 42,
      plumeHeight: 230,
      idleDuration: 7.0,
      warningDuration: 2.5,
      eruptDuration: 2.5,
      coolingDuration: 2.0,
      initialDelay: 0,
    },
  ],
  pressure: {
    initial: 12,
    critical: 100,
    baseRate: 2.2,
    surgeRate: 4.0,
  },
});

export const LEVEL_2_TWIN_GEYSER_CRISIS = Object.freeze({
  id: 2,
  name: 'Level 2: Twin Geyser Crisis',
  timeLimit: 75,
  sun: {
    xRatio: 0.52,
    yRatio: 0.2,
  },
  reflectors: [
    {
      xRatio: 0.16,
      yOffset: -50,
      initialAngle: -0.5,
    },
    {
      xRatio: 0.52,
      yOffset: -42,
      initialAngle: -0.35,
    },
  ],
  receivers: [
    {
      xRatio: 0.38,
      yOffset: -155,
      radius: 22,
      maxEnergy: 100,
      chargeRate: 28,
      coolRate: 12,
    },
    {
      xRatio: 0.84,
      yOffset: -135,
      radius: 22,
      maxEnergy: 100,
      chargeRate: 28,
      coolRate: 12,
    },
  ],
  vents: [
    {
      id: 1,
      xRatio: 0.3,
      yOffset: -14,
      width: 36,
      releaseAmount: 24,
      cooldownDuration: 4.2,
    },
    {
      id: 2,
      xRatio: 0.68,
      yOffset: -14,
      width: 36,
      releaseAmount: 24,
      cooldownDuration: 4.2,
    },
  ],
  geysers: [
    {
      xRatio: 0.27,
      yOffset: -14,
      width: 40,
      plumeHeight: 230,
      idleDuration: 4.5,
      warningDuration: 1.8,
      eruptDuration: 2.2,
      coolingDuration: 1.5,
      initialDelay: 0.5,
    },
    {
      xRatio: 0.66,
      yOffset: -14,
      width: 40,
      plumeHeight: 230,
      idleDuration: 4.5,
      warningDuration: 1.8,
      eruptDuration: 2.2,
      coolingDuration: 1.5,
      initialDelay: 3.0,
    },
  ],
  pressure: {
    initial: 18,
    critical: 100,
    baseRate: 4.2,
    surgeRate: 7.5,
  },
});

export const LEVELS = [LEVEL_1_CALM_BASIN, LEVEL_2_TWIN_GEYSER_CRISIS];
