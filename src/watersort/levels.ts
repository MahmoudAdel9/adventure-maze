import { defaultExtraBottles, defaultThresholds, defaultTimeLimit } from './rating';
import type { Difficulty, WaterSortLevel } from './types';

interface LevelDef {
  difficulty: Difficulty;
  capacity: number;
  bottles: number[][];
  minMoves: number;
  thresholds?: { three: number; two: number };
  extraBottles?: number;
  timeLimitSec?: number;
  moveLimit?: number;
}

/** Generated + solver-verified water-sort puzzles. */
const DEFS: LevelDef[] = [
  {
    difficulty: 'beginner',
    capacity: 3,
    bottles: [[1,0,0],[],[],[0,1,1]],
    minMoves: 3,
    // seed 20271102
  },
  {
    difficulty: 'beginner',
    capacity: 3,
    bottles: [[0,0,1],[],[0,1,1],[]],
    minMoves: 3,
    // seed 20271136
  },
  {
    difficulty: 'beginner',
    capacity: 4,
    bottles: [[1,0,1,0],[],[1,0,1,0],[]],
    minMoves: 7,
    // seed 20281143
  },
  {
    difficulty: 'beginner',
    capacity: 4,
    bottles: [[],[],[0,1,0,1],[1,1,0,0]],
    minMoves: 5,
    // seed 20301123
  },
  {
    difficulty: 'beginner',
    capacity: 4,
    bottles: [[],[2,2,0,0],[2,0,1,0],[],[1,2,1,1]],
    minMoves: 8,
    // seed 20301157
  },
  {
    difficulty: 'beginner',
    capacity: 4,
    bottles: [[],[1,1,2,1],[0,0,2,0],[0,2,2,1],[]],
    minMoves: 8,
    // seed 20311164
  },
  {
    difficulty: 'easy',
    capacity: 4,
    bottles: [[0,2,0,1],[2,0,1,0],[],[2,1,2,1],[]],
    minMoves: 10,
    // seed 20321171
  },
  {
    difficulty: 'easy',
    capacity: 4,
    bottles: [[],[],[1,0,0,2],[2,2,1,1],[2,0,0,1]],
    minMoves: 7,
    // seed 20331178
  },
  {
    difficulty: 'easy',
    capacity: 4,
    bottles: [[0,1,0,1],[],[],[2,2,1,2],[0,0,2,1]],
    minMoves: 8,
    // seed 20341185
  },
  {
    difficulty: 'easy',
    capacity: 4,
    bottles: [[1,2,3,0],[],[2,3,0,1],[],[0,3,2,0],[1,1,3,2]],
    minMoves: 13,
    // seed 20351192
  },
  {
    difficulty: 'easy',
    capacity: 4,
    bottles: [[1,3,1,0],[3,0,1,0],[3,2,3,2],[],[],[2,1,0,2]],
    minMoves: 14,
    // seed 20361199
  },
  {
    difficulty: 'easy',
    capacity: 4,
    bottles: [[],[2,3,3,0],[1,0,1,2],[],[1,0,2,2],[3,1,3,0]],
    minMoves: 12,
    // seed 20371206
  },
  {
    difficulty: 'medium',
    capacity: 4,
    bottles: [[3,0,2,1],[3,0,0,3],[],[0,1,1,2],[],[3,1,2,2]],
    minMoves: 11,
    // seed 20381213
  },
  {
    difficulty: 'medium',
    capacity: 4,
    bottles: [[],[0,3,2,0],[],[3,0,2,1],[1,2,0,1],[3,3,1,2]],
    minMoves: 13,
    // seed 20391220
  },
  {
    difficulty: 'medium',
    capacity: 4,
    bottles: [[3,2,0,1],[2,3,3,1],[0,2,0,1],[],[],[2,0,1,3]],
    minMoves: 12,
    // seed 20401227
  },
  {
    difficulty: 'medium',
    capacity: 4,
    bottles: [[4,3,0,4],[2,3,0,4],[3,0,1,4],[3,0,1,1],[2,1,2,2],[],[]],
    minMoves: 16,
    // seed 20411234
  },
  {
    difficulty: 'medium',
    capacity: 4,
    bottles: [[],[4,1,3,4],[2,0,2,4],[0,3,3,3],[4,0,2,1],[1,2,1,0],[]],
    minMoves: 15,
    // seed 20421241
  },
  {
    difficulty: 'medium',
    capacity: 4,
    bottles: [[4,2,0,2],[0,1,1,4],[],[2,4,3,0],[3,3,2,0],[4,3,1,1],[]],
    minMoves: 14,
    // seed 20431248
  },
  {
    difficulty: 'hard',
    capacity: 4,
    bottles: [[],[0,2,0,2],[3,2,1,4],[],[4,1,3,4],[1,0,4,0],[3,3,1,2]],
    minMoves: 16,
    // seed 20441255
  },
  {
    difficulty: 'hard',
    capacity: 4,
    bottles: [[1,3,4,0],[],[3,1,2,1],[1,0,0,0],[3,4,3,2],[],[4,4,2,2]],
    minMoves: 13,
    // seed 20451262
  },
  {
    difficulty: 'hard',
    capacity: 4,
    bottles: [[1,4,5,2],[1,5,5,0],[5,4,1,3],[4,4,0,3],[2,0,2,3],[],[],[2,1,0,3]],
    minMoves: 18,
    // seed 20461269
  },
  {
    difficulty: 'hard',
    capacity: 4,
    bottles: [[0,5,3,0],[],[0,1,0,4],[],[2,1,3,4],[2,5,2,5],[1,4,4,3],[5,2,1,3]],
    minMoves: 19,
    // seed 20471276
  },
  {
    difficulty: 'hard',
    capacity: 4,
    bottles: [[0,3,4,3],[1,4,2,5],[1,3,3,1],[4,6,6,6],[],[0,2,2,4],[],[6,0,5,2],[5,0,5,1]],
    minMoves: 20,
    // seed 20481283
  },
  {
    difficulty: 'hard',
    capacity: 4,
    bottles: [[6,5,0,5],[0,1,5,6],[],[0,5,4,2],[],[1,3,2,3],[6,3,4,4],[6,3,1,4],[0,2,1,2]],
    minMoves: 24,
    // seed 20491290
  },
  {
    difficulty: 'expert',
    capacity: 4,
    bottles: [[5,1,4,4],[3,2,3,5],[5,0,5,2],[],[3,6,3,1],[4,1,6,6],[4,2,0,0],[0,6,2,1],[]],
    minMoves: 21,
    // seed 20501297
  },
  {
    difficulty: 'expert',
    capacity: 4,
    bottles: [[],[3,0,1,6],[0,4,0,0],[],[6,5,1,3],[2,4,5,2],[1,3,2,3],[5,1,4,5],[6,2,6,4]],
    minMoves: 22,
    // seed 20511304
  },
  {
    difficulty: 'expert',
    capacity: 4,
    bottles: [[2,3,1,0],[6,1,2,2],[4,0,6,5],[],[6,4,6,1],[],[3,1,4,0],[2,5,4,3],[5,3,5,0]],
    minMoves: 22,
    // seed 20521311
  },
  {
    difficulty: 'expert',
    capacity: 4,
    bottles: [[6,4,1,0],[7,5,2,2],[5,1,0,4],[7,1,3,1],[5,2,3,3],[6,3,5,2],[],[6,4,7,0],[],[4,6,0,7]],
    minMoves: 26,
    // seed 20531318
  },
  {
    difficulty: 'expert',
    capacity: 4,
    bottles: [[],[2,5,0,6],[1,7,3,2],[4,7,4,5],[7,5,7,1],[2,0,3,4],[],[1,0,5,6],[2,3,1,4],[6,6,0,3]],
    minMoves: 27,
    // seed 20541325
  },
  {
    difficulty: 'expert',
    capacity: 4,
    bottles: [[],[],[0,1,6,5],[1,1,4,5],[2,5,7,2],[3,2,3,0],[1,6,7,4],[0,4,7,6],[3,5,2,4],[6,7,0,3]],
    minMoves: 26,
    // seed 20551332
  },
];

export const WATER_SORT_LEVELS: WaterSortLevel[] = DEFS.map((d, index) => {
  const thresholds = d.thresholds ?? defaultThresholds(d.minMoves);
  return {
    id: `ws-${index + 1}`,
    index,
    difficulty: d.difficulty,
    capacity: d.capacity,
    bottles: d.bottles.map((b) => b.slice()),
    minMoves: d.minMoves,
    thresholds,
    extraBottles: d.extraBottles ?? defaultExtraBottles(d.difficulty),
    timeLimitSec: d.timeLimitSec ?? defaultTimeLimit(d.difficulty),
    moveLimit: d.moveLimit ?? thresholds.two,
  };
});

export function getWaterSortLevel(index: number): WaterSortLevel | null {
  return WATER_SORT_LEVELS[index] ?? null;
}

export function puzzleFromLevel(level: WaterSortLevel) {
  return {
    capacity: level.capacity,
    bottles: level.bottles.map((b) => b.slice()),
  };
}
