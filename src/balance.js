export const BALANCE = Object.freeze({
  LEVEL_1: Object.freeze({
    timeLimit: null,
    pressure: Object.freeze({
      initial: 10,
      critical: 100,
      baseRate: 3.4,
      surgeRate: 5.8,
    }),
    receiver: Object.freeze({
      radius: 22,
      maxEnergy: 100,
      chargeRate: 26,
      coolRate: 8,
    }),
    vent: Object.freeze({
      releaseAmount: 28,
      cooldownDuration: 4.0,
    }),
    geyser: Object.freeze({
      idleDuration: 7.0,
      warningDuration: 2.5,
      eruptDuration: 2.2,
      coolingDuration: 2.0,
    }),
  }),
  LEVEL_2: Object.freeze({
    timeLimit: 75,
    pressure: Object.freeze({
      initial: 16,
      critical: 100,
      baseRate: 5.2,
      surgeRate: 8.8,
    }),
    receiver: Object.freeze({
      radius: 22,
      maxEnergy: 100,
      chargeRate: 24,
      coolRate: 11,
    }),
    vent: Object.freeze({
      releaseAmount: 24,
      cooldownDuration: 4.5,
    }),
    geyser: Object.freeze({
      idleDuration: 4.5,
      warningDuration: 1.8,
      eruptDuration: 2.2,
      coolingDuration: 1.5,
    }),
  }),
});
