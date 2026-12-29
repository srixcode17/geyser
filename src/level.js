import { BALANCE } from './balance.js';

export const LEVEL_1_CALM_BASIN = Object.freeze({
  id: 1,
  name: 'Level 1: Calm Basin',
  timeLimit: BALANCE.LEVEL_1.timeLimit,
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
      ...BALANCE.LEVEL_1.receiver,
    },
  ],
  vents: [
    {
      id: 1,
      xRatio: 0.5,
      yOffset: -14,
      width: 40,
      ...BALANCE.LEVEL_1.vent,
    },
  ],
  geysers: [
    {
      xRatio: 0.42,
      yOffset: -14,
      width: 42,
      plumeHeight: 230,
      ...BALANCE.LEVEL_1.geyser,
      initialDelay: 0,
    },
  ],
  pressure: BALANCE.LEVEL_1.pressure,
});

export const LEVEL_2_TWIN_GEYSER_CRISIS = Object.freeze({
  id: 2,
  name: 'Level 2: Twin Geyser Crisis',
  timeLimit: BALANCE.LEVEL_2.timeLimit,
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
      ...BALANCE.LEVEL_2.receiver,
    },
    {
      xRatio: 0.84,
      yOffset: -135,
      ...BALANCE.LEVEL_2.receiver,
    },
  ],
  vents: [
    {
      id: 1,
      xRatio: 0.3,
      yOffset: -14,
      width: 36,
      ...BALANCE.LEVEL_2.vent,
    },
    {
      id: 2,
      xRatio: 0.68,
      yOffset: -14,
      width: 36,
      ...BALANCE.LEVEL_2.vent,
    },
  ],
  geysers: [
    {
      xRatio: 0.27,
      yOffset: -14,
      width: 40,
      plumeHeight: 230,
      ...BALANCE.LEVEL_2.geyser,
      initialDelay: 0.5,
    },
    {
      xRatio: 0.66,
      yOffset: -14,
      width: 40,
      plumeHeight: 230,
      ...BALANCE.LEVEL_2.geyser,
      initialDelay: 3.0,
    },
  ],
  pressure: BALANCE.LEVEL_2.pressure,
});

export const LEVELS = [LEVEL_1_CALM_BASIN, LEVEL_2_TWIN_GEYSER_CRISIS];
