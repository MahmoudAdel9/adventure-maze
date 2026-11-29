export type Dir = 'N' | 'E' | 'S' | 'W';

export type Difficulty = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert';

export type ChallengeMode =
  | 'normal'
  | 'limited'
  | 'perfect'
  | 'noUndo'
  | 'timed'
  | 'sequence'
  | 'daily';

export type GameStatus = 'playing' | 'won' | 'failed';

export interface Point {
  x: number;
  y: number;
}

export type TileKind =
  | 'floor'
  | 'wall'
  | 'target'
  | 'ice'
  | 'oneWay'
  | 'fragile'
  | 'teleport'
  | 'switch'
  | 'door'
  | 'key'
  | 'keyDoor';

export interface Tile {
  kind: TileKind;
  /** Target under this tile (boxes need targets; tile may also be ice/floor etc.) */
  target?: boolean;
  dir?: Dir;
  pairId?: number;
  switchId?: number;
  /** Key/keyDoor color bit index (0 = gold). */
  keyId?: number;
}

export interface MovingObstacle {
  id: number;
  path: Point[];
  mode: 'loop' | 'pingpong';
}

/** Dynamic board state — plain data, cloneable. */
export interface Snapshot {
  player: Point;
  boxes: Point[];
  /** Bitmask of held keys. */
  keys: number;
  /** Bitmask of permanently opened key-doors. */
  openedDoors: number;
  /** Bitmask of switch states (toggled = bit set). */
  switches: number;
  /** Encoded broken fragile cells: y * cols + x */
  brokenFragile: number[];
  /** Turn counter for moving obstacles. */
  t: number;
  moves: number;
  pushes: number;
  /** Boxes that have been placed on a target in sequence mode (by box index). */
  sequencePlaced: number[];
}

export type MoveEvent =
  | 'step'
  | 'push'
  | 'blocked'
  | 'boxOnTarget'
  | 'allTargets'
  | 'teleport'
  | 'switch'
  | 'key'
  | 'unlock'
  | 'slide'
  | 'fall'
  | 'win';

export interface MoveResult {
  snap: Snapshot;
  events: MoveEvent[];
  /** Intermediate positions for slide/teleport animation of the player. */
  path: Point[];
  /** Index of pushed box, if any. */
  pushedBox?: number;
  /** Intermediate positions of the pushed box (ice slide). */
  boxPath?: Point[];
}

export interface StarBand {
  three: number;
  two: number;
}

export interface StarThresholds {
  moves: StarBand;
  pushes: StarBand;
}

export interface LevelGrid {
  cols: number;
  rows: number;
  tiles: Tile[][];
  targets: Point[];
  obstacles: MovingObstacle[];
  /** If true, boxes must land on targets in index order. */
  sequence: boolean;
}

export interface BoxLevel {
  id: string;
  index: number;
  difficulty: Difficulty;
  grid: LevelGrid;
  start: Snapshot;
  minMoves: number;
  minPushes: number;
  thresholds: StarThresholds;
  pushLimit: number;
  timeLimitSec: number;
  intro?: string;
}

export interface HintInfo {
  dir: Dir;
  boxFrom?: Point;
  boxTo?: Point;
  reason: string;
  /** Highlight undo when the position is deadlocked. */
  suggestUndo?: boolean;
}

export interface WinResult {
  stars: number;
  label: string;
  moves: number;
  pushes: number;
  optimalMoves: number;
  optimalPushes: number;
  hintsUsed: number;
  mode: ChallengeMode;
  newAchievements: string[];
}

export const DX: Record<Dir, number> = { N: 0, E: 1, S: 0, W: -1 };
export const DY: Record<Dir, number> = { N: -1, E: 0, S: 1, W: 0 };
export const DIRS: Dir[] = ['N', 'E', 'S', 'W'];
export const OPPOSITE: Record<Dir, Dir> = { N: 'S', E: 'W', S: 'N', W: 'E' };

export function pointKey(p: Point): string {
  return `${p.x},${p.y}`;
}

export function cellIndex(x: number, y: number, cols: number): number {
  return y * cols + x;
}

export function cloneSnap(s: Snapshot): Snapshot {
  return {
    player: { x: s.player.x, y: s.player.y },
    boxes: s.boxes.map((b) => ({ x: b.x, y: b.y })),
    keys: s.keys,
    openedDoors: s.openedDoors,
    switches: s.switches,
    brokenFragile: s.brokenFragile.slice(),
    t: s.t,
    moves: s.moves,
    pushes: s.pushes,
    sequencePlaced: s.sequencePlaced.slice(),
  };
}

export function samePoint(a: Point, b: Point): boolean {
  return a.x === b.x && a.y === b.y;
}
