export type ShapeKind =
  | 'circle'
  | 'square'
  | 'triangle'
  | 'star'
  | 'heart'
  | 'arrow'
  | 'hexagon';

export type ColorKey =
  | 'red'
  | 'blue'
  | 'green'
  | 'yellow'
  | 'orange'
  | 'purple'
  | 'pink'
  | 'teal';

export type SizeKey = 's' | 'm' | 'l';

export type RotationDeg = 0 | 45 | 90 | 135 | 180 | 225 | 270 | 315;

export type Category =
  | 'color'
  | 'shape'
  | 'number'
  | 'sizeDirection'
  | 'mixed'
  | 'logic';

export type Difficulty = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert';

export type ChallengeMode =
  | 'normal'
  | 'timed'
  | 'perfect'
  | 'nohint'
  | 'mixed'
  | 'daily';

export type GameStatus = 'playing' | 'solved' | 'failed';

export interface PatternItem {
  shape?: ShapeKind;
  color?: ColorKey;
  size?: SizeKey;
  rotation?: RotationDeg;
  value?: number;
}

export interface StarThresholds {
  threeMaxMistakes: number;
  twoMaxMistakes: number;
  twoMaxHints: number;
  targetSec?: number;
}

export interface PatternPuzzle {
  id: string;
  index: number;
  category: Category;
  difficulty: Difficulty;
  /** Exactly one null = the missing slot (may be mid-sequence). */
  sequence: (PatternItem | null)[];
  answer: PatternItem;
  distractors: PatternItem[];
  hints: string[];
  explanation: string;
  thresholds: StarThresholds;
}

export interface LevelBest {
  mistakes: number;
  hints: number;
  seconds: number;
}

export interface WinResult {
  stars: number;
  label: string;
  mistakes: number;
  hintsUsed: number;
  elapsedSec: number;
  mode: ChallengeMode;
  explanation: string;
  newAchievements: string[];
}

export interface SessionState {
  mode: ChallengeMode;
  queue: PatternPuzzle[];
  index: number;
  score: number;
  deadline: number | null;
  remainingSec: number | null;
  hintsDisabled: boolean;
}
