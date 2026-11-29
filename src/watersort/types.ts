export type Difficulty = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert';

export type ChallengeMode =
  | 'normal'
  | 'limited'
  | 'perfect'
  | 'noUndo'
  | 'noExtra'
  | 'timed'
  | 'daily';

export type GameStatus = 'playing' | 'won' | 'failed';

/** Color index into the palette (0-based). */
export type ColorId = number;

/** Bottle contents from bottom to top. */
export type Bottle = ColorId[];

export interface Puzzle {
  capacity: number;
  bottles: Bottle[];
}

export type PourReject =
  | 'same'
  | 'emptySource'
  | 'full'
  | 'colorMismatch'
  | 'alreadyComplete'
  | 'ok';

export interface PourRecord {
  from: number;
  to: number;
  color: ColorId;
  count: number;
}

export interface PourResult {
  puzzle: Puzzle;
  record: PourRecord;
}

export interface StarThresholds {
  three: number;
  two: number;
}

export interface WaterSortLevel {
  id: string;
  index: number;
  difficulty: Difficulty;
  capacity: number;
  bottles: Bottle[];
  minMoves: number;
  thresholds: StarThresholds;
  /** Extra empty bottles the player may add. */
  extraBottles: number;
  timeLimitSec: number;
  /** Move cap for limited-moves challenge. */
  moveLimit: number;
}

export interface HintInfo {
  from: number;
  to: number;
  reason: string;
}

export interface PendingPour {
  from: number;
  to: number;
  color: ColorId;
  count: number;
}

export interface WinResult {
  stars: number;
  label: string;
  moves: number;
  optimal: number;
  hintsUsed: number;
  extraUsed: number;
  mode: ChallengeMode;
  newAchievements: string[];
}
