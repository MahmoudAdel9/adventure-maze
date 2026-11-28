import type { Dir, LevelConfig, LevelFeatures } from './types';

/** Wall bitmasks: N=شمال, E=شرق, S=جنوب, W=غرب */
export const N = 1;
export const E = 2;
export const S = 4;
export const W = 8;

export const OPPOSITE: Record<Dir, number> = { N: S, E: W, S: N, W: E };
export const OPPOSITE_DIR: Record<Dir, Dir> = { N: 'S', E: 'W', S: 'N', W: 'E' };
export const DX: Record<Dir, number> = { N: 0, E: 1, S: 0, W: -1 };
export const DY: Record<Dir, number> = { N: -1, E: 0, S: 1, W: 0 };
export const DIR_BITS: Record<Dir, number> = { N, E, S, W };
export const DIRS: Dir[] = ['N', 'E', 'S', 'W'];

export const STORAGE_KEY = 'adventureMaze.v2';
export const STORAGE_KEY_V1 = 'adventureMaze.v1';
export const MOVE_MS = 180;
export const HINT_MS = 2500;

const NONE: LevelFeatures = {
  stars: 0,
  doors: 0,
  portals: 0,
  obstacles: 0,
  fragile: 0,
  slippery: 0,
  oneWay: 0,
  switches: 0,
  golden: false,
};

/** 12 main levels (introduce mechanics gradually) + 2 bonus levels */
export const LEVELS: LevelConfig[] = [
  // 1 — basics + stars
  { cols: 5, rows: 5, seed: 101, loopFactor: 0.22, features: { ...NONE, stars: 3 } },
  // 2 — stars, slightly bigger
  { cols: 7, rows: 7, seed: 202, loopFactor: 0.18, features: { ...NONE, stars: 3 } },
  // 3 — keys & doors
  {
    cols: 7,
    rows: 7,
    seed: 303,
    loopFactor: 0.16,
    features: { ...NONE, stars: 3, doors: 1 },
  },
  // 4 — portals
  {
    cols: 9,
    rows: 9,
    seed: 404,
    loopFactor: 0.15,
    features: { ...NONE, stars: 3, portals: 1 },
  },
  // 5 — slippery
  {
    cols: 9,
    rows: 9,
    seed: 505,
    loopFactor: 0.14,
    features: { ...NONE, stars: 3, slippery: 4 },
  },
  // 6 — one-way
  {
    cols: 9,
    rows: 9,
    seed: 606,
    loopFactor: 0.13,
    features: { ...NONE, stars: 3, oneWay: 3 },
  },
  // 7 — fragile
  {
    cols: 9,
    rows: 9,
    seed: 707,
    loopFactor: 0.12,
    features: { ...NONE, stars: 3, fragile: 4 },
  },
  // 8 — switches & gates
  {
    cols: 11,
    rows: 11,
    seed: 808,
    loopFactor: 0.12,
    features: { ...NONE, stars: 3, switches: 1 },
  },
  // 9 — moving obstacles
  {
    cols: 11,
    rows: 11,
    seed: 909,
    loopFactor: 0.11,
    features: { ...NONE, stars: 3, obstacles: 1 },
  },
  // 10 — golden carrot + mix
  {
    cols: 11,
    rows: 11,
    seed: 1010,
    loopFactor: 0.1,
    features: { ...NONE, stars: 3, doors: 1, golden: true },
  },
  // 11 — richer mix
  {
    cols: 13,
    rows: 13,
    seed: 1111,
    loopFactor: 0.1,
    features: {
      ...NONE,
      stars: 3,
      portals: 1,
      slippery: 3,
      fragile: 2,
      golden: true,
    },
  },
  // 12 — full toolkit
  {
    cols: 13,
    rows: 13,
    seed: 1212,
    loopFactor: 0.09,
    features: {
      ...NONE,
      stars: 3,
      doors: 1,
      portals: 1,
      obstacles: 1,
      switches: 1,
      oneWay: 2,
      golden: true,
    },
  },
  // Bonus 1
  {
    cols: 15,
    rows: 15,
    seed: 2001,
    loopFactor: 0.08,
    bonus: true,
    features: {
      ...NONE,
      stars: 3,
      doors: 2,
      portals: 1,
      obstacles: 2,
      fragile: 3,
      slippery: 4,
      switches: 2,
      oneWay: 3,
      golden: true,
    },
  },
  // Bonus 2
  {
    cols: 15,
    rows: 15,
    seed: 2002,
    loopFactor: 0.07,
    bonus: true,
    features: {
      ...NONE,
      stars: 3,
      doors: 2,
      portals: 2,
      obstacles: 2,
      fragile: 4,
      slippery: 5,
      switches: 2,
      oneWay: 4,
      golden: true,
      requireStars: true,
    },
  },
];

export const MAIN_LEVEL_COUNT = LEVELS.filter((l) => !l.bonus).length;
export const BONUS_UNLOCK_GOLDEN = 2;
