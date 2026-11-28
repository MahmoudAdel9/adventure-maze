export type Axis = 'h' | 'v';

export type Difficulty = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert';

export type ChallengeMode = 'normal' | 'limited' | 'perfect' | 'timed' | 'daily';

export type GameStatus = 'playing' | 'won' | 'failed';

export interface Block {
  id: string;
  x: number;
  y: number;
  len: 2 | 3;
  axis: Axis;
  target?: boolean;
}

export interface Board {
  size: number;
  blocks: Block[];
}

export interface Move {
  id: string;
  /** Signed cells along the block's axis (positive = right/down) */
  delta: number;
}

export interface StarThresholds {
  three: number;
  two: number;
}

export interface UnblockLevel {
  id: string;
  index: number;
  difficulty: Difficulty;
  /** 36-char grid for a 6×6 board */
  grid: string;
  minMoves: number;
  thresholds: StarThresholds;
  timeLimitSec: number;
  /** Move cap for limited-moves challenge (defaults to two-star threshold) */
  moveLimit: number;
}

export interface HintInfo {
  blockId: string;
  /** Positive = right/down, negative = left/up */
  delta: number;
}

export interface WinResult {
  stars: number;
  label: string;
  moves: number;
  optimal: number;
  hintsUsed: number;
  mode: ChallengeMode;
  newAchievements: string[];
}
