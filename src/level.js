export const LEVEL_1_CALM_BASIN = Object.freeze({
  id: 1,
  name: 'Level 1: Calm Basin',
  sun: {
    xRatio: 0.74,
    yRatio: 0.24,
  },
  reflector: {
    xRatio: 0.21,
    yOffset: -50,
    initialAngle: -0.45,
  },
  receiver: {
    xRatio: 0.79,
    yOffset: -144,
    radius: 22,
    maxEnergy: 100,
    chargeRate: 30,
    coolRate: 10,
  },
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
