import type { Dir, LevelConfig } from './types';

/** Wall bitmasks: N=شمال, E=شرق, S=جنوب, W=غرب */
export const N = 1;
export const E = 2;
export const S = 4;
export const W = 8;

export const OPPOSITE: Record<Dir, number> = { N: S, E: W, S: N, W: E };
export const DX: Record<Dir, number> = { N: 0, E: 1, S: 0, W: -1 };
export const DY: Record<Dir, number> = { N: -1, E: 0, S: 1, W: 0 };
export const DIR_BITS: Record<Dir, number> = { N, E, S, W };
export const DIRS: Dir[] = ['N', 'E', 'S', 'W'];

export const STORAGE_KEY = 'adventureMaze.v1';
export const MOVE_MS = 180;

/** مستويات متزايدة الصعوبة: أكبر حجماً وحلزونات أقل = نهايات مسدودة أكثر */
export const LEVELS: LevelConfig[] = [
  { cols: 5, rows: 5, seed: 101, loopFactor: 0.22 },
  { cols: 7, rows: 7, seed: 202, loopFactor: 0.18 },
  { cols: 9, rows: 9, seed: 303, loopFactor: 0.15 },
  { cols: 11, rows: 11, seed: 404, loopFactor: 0.12 },
  { cols: 13, rows: 13, seed: 505, loopFactor: 0.1 },
  { cols: 15, rows: 15, seed: 606, loopFactor: 0.08 },
  { cols: 16, rows: 16, seed: 707, loopFactor: 0.07 },
  { cols: 17, rows: 17, seed: 808, loopFactor: 0.06 },
];
