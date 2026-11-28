export type Dir = 'N' | 'E' | 'S' | 'W';

export type Screen = 'menu' | 'levels' | 'game';

export interface Point {
  x: number;
  y: number;
}

export interface LevelConfig {
  cols: number;
  rows: number;
  seed: number;
  loopFactor: number;
}

export interface Maze {
  cols: number;
  rows: number;
  /** Wall bitmasks per cell: N=1, E=2, S=4, W=8 */
  cells: number[][];
}

export interface MazeLayout {
  ox: number;
  oy: number;
  cell: number;
  size: number;
}

export interface RatingResult {
  stars: number;
  label: string;
}

export interface SaveData {
  best: Record<string, number>;
  stars: Record<string, number>;
  totalSteps: number;
  unlocked: number;
}

export interface WinInfo {
  stars: number;
  label: string;
  steps: number;
  optimal: number;
}

export interface GameLevel {
  levelIndex: number;
  maze: Maze;
  start: Point;
  goal: Point;
  optimal: number;
}

export type RabbitAnim = 'idle' | 'hop' | 'bump';
