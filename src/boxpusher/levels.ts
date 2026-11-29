import { parseLevel } from './engine';
import { LEVEL_DEFS } from './levelDefs';
import {
  defaultPushLimit,
  defaultThresholds,
  defaultTimeLimit,
} from './rating';
import type { BoxLevel } from './types';

/** Solver-verified minMoves / minPushes for each LEVEL_DEFS entry. */
const SOLVED: Array<{ minMoves: number; minPushes: number }> = [
  { minMoves: 1, minPushes: 1 },
  { minMoves: 4, minPushes: 2 },
  { minMoves: 6, minPushes: 2 },
  { minMoves: 4, minPushes: 2 },
  { minMoves: 3, minPushes: 2 },
  { minMoves: 10, minPushes: 4 },
  { minMoves: 10, minPushes: 3 },
  { minMoves: 8, minPushes: 4 },
  { minMoves: 8, minPushes: 2 },
  { minMoves: 9, minPushes: 2 },
  { minMoves: 11, minPushes: 4 },
  { minMoves: 4, minPushes: 2 },
  { minMoves: 11, minPushes: 4 },
  { minMoves: 12, minPushes: 4 },
  { minMoves: 9, minPushes: 3 },
  { minMoves: 16, minPushes: 6 },
  { minMoves: 8, minPushes: 1 },
  { minMoves: 15, minPushes: 4 },
  { minMoves: 11, minPushes: 5 },
  { minMoves: 15, minPushes: 7 },
  { minMoves: 21, minPushes: 8 },
  { minMoves: 16, minPushes: 6 },
  { minMoves: 9, minPushes: 3 },
  { minMoves: 10, minPushes: 4 },
  { minMoves: 10, minPushes: 3 },
  { minMoves: 24, minPushes: 9 },
  { minMoves: 8, minPushes: 3 },
  { minMoves: 19, minPushes: 10 },
  { minMoves: 20, minPushes: 8 },
  { minMoves: 17, minPushes: 8 },
  { minMoves: 11, minPushes: 4 },
  { minMoves: 13, minPushes: 4 },
  { minMoves: 11, minPushes: 3 },
  { minMoves: 16, minPushes: 6 },
  { minMoves: 24, minPushes: 9 },
  { minMoves: 10, minPushes: 3 },
  { minMoves: 11, minPushes: 4 },
  { minMoves: 12, minPushes: 2 },
  { minMoves: 22, minPushes: 8 },
  { minMoves: 23, minPushes: 8 },
];

function buildLevel(index: number): BoxLevel {
  const def = LEVEL_DEFS[index]!;
  const stats = SOLVED[index]!;
  const { grid, start } = parseLevel(def.map, def.meta);
  const minMoves = def.minMoves ?? stats.minMoves;
  const minPushes = def.minPushes ?? stats.minPushes;
  const thresholds = defaultThresholds(minMoves, minPushes);
  return {
    id: `bp-${index}`,
    index,
    difficulty: def.difficulty,
    grid,
    start,
    minMoves,
    minPushes,
    thresholds,
    pushLimit: defaultPushLimit(minPushes),
    timeLimitSec: defaultTimeLimit(def.difficulty),
    intro: def.intro,
  };
}

export const BOX_LEVELS: BoxLevel[] = LEVEL_DEFS.map((_, i) => buildLevel(i));

export function getBoxLevel(index: number): BoxLevel | null {
  if (index < 0 || index >= BOX_LEVELS.length) return null;
  return BOX_LEVELS[index]!;
}

export function cloneLevelStart(level: BoxLevel) {
  const { start } = level;
  return {
    player: { ...start.player },
    boxes: start.boxes.map((b) => ({ ...b })),
    keys: start.keys,
    openedDoors: start.openedDoors,
    switches: start.switches,
    brokenFragile: start.brokenFragile.slice(),
    t: start.t,
    moves: 0,
    pushes: 0,
    sequencePlaced: [] as number[],
  };
}
