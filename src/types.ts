export type Dir = 'N' | 'E' | 'S' | 'W';

export type Action = Dir | 'wait';

export interface Point {
  x: number;
  y: number;
}

export type TileKind = 'floor' | 'fragile' | 'slippery' | 'oneWay' | 'switch';

export interface Tile {
  kind: TileKind;
  /** For oneWay tiles */
  dir?: Dir;
  /** For switch tiles (0–2) */
  switchId?: number;
}

export type KeyColor = 'gold' | 'silver' | 'bronze';

export type EntityKind =
  | 'star'
  | 'key'
  | 'door'
  | 'portal'
  | 'gate'
  | 'obstacle'
  | 'goldenCarrot';

export interface StarEntity {
  kind: 'star';
  id: number;
  pos: Point;
}

export interface KeyEntity {
  kind: 'key';
  color: KeyColor;
  pos: Point;
}

export interface DoorEntity {
  kind: 'door';
  color: KeyColor;
  pos: Point;
}

export interface PortalEntity {
  kind: 'portal';
  pairId: number;
  pos: Point;
}

export interface GateEntity {
  kind: 'gate';
  switchId: number;
  openByDefault: boolean;
  pos: Point;
}

export interface ObstacleEntity {
  kind: 'obstacle';
  id: number;
  path: Point[];
  mode: 'loop' | 'pingpong';
}

export interface GoldenCarrotEntity {
  kind: 'goldenCarrot';
  pos: Point;
}

export type Entity =
  | StarEntity
  | KeyEntity
  | DoorEntity
  | PortalEntity
  | GateEntity
  | ObstacleEntity
  | GoldenCarrotEntity;

export interface Maze {
  cols: number;
  rows: number;
  /** Wall bitmasks per cell: N=1, E=2, S=4, W=8 */
  cells: number[][];
}

export interface LevelFeatures {
  stars: number;
  doors: number;
  portals: number;
  obstacles: number;
  fragile: number;
  slippery: number;
  oneWay: number;
  switches: number;
  golden: boolean;
  requireStars?: boolean;
}

export interface LevelConfig {
  cols: number;
  rows: number;
  seed: number;
  loopFactor: number;
  features: LevelFeatures;
  bonus?: boolean;
}

/** Complete dynamic game state — cloneable plain data */
export interface Snapshot {
  pos: Point;
  facing: Dir;
  /** Turn counter (for obstacle timing) */
  t: number;
  /** Bitmask of held key colors: gold=1, silver=2, bronze=4 */
  keys: number;
  /** Bitmask of permanently opened door colors */
  openedDoors: number;
  /** Bitmask of collected stars (by star id 0–2) */
  collectedStars: number;
  golden: boolean;
  /** Encoded set of broken fragile cells: y * cols + x */
  brokenFragile: number[];
  /** Bitmask of switch states (toggled = bit set) */
  switches: number;
  moves: number;
}

export type GameEvent =
  | 'step'
  | 'wait'
  | 'bump'
  | 'blocked-obstacle'
  | 'collect-star'
  | 'collect-key'
  | 'unlock'
  | 'teleport'
  | 'switch'
  | 'slide'
  | 'fall'
  | 'golden'
  | 'win';

export interface StepResult {
  snap: Snapshot;
  events: GameEvent[];
  /** Intermediate positions for slide/teleport animation */
  path: Point[];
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

export interface WinInfo {
  stars: number;
  label: string;
  steps: number;
  optimal: number;
  collectedStars: number;
  golden: boolean;
  hintsUsed: number;
}

export interface GameLevel {
  levelIndex: number;
  id: string;
  maze: Maze;
  tiles: Tile[][];
  entities: Entity[];
  start: Point;
  goal: Point;
  initial: Snapshot;
  optimal: number;
  /** Shortest win for each star-subset mask (0–7) */
  optimalBySubset: number[];
  features: LevelFeatures;
  bonus: boolean;
}

export type RabbitAnim =
  | 'idle'
  | 'hop'
  | 'bump'
  | 'collect'
  | 'teleportOut'
  | 'teleportIn'
  | 'slide'
  | 'fall'
  | 'victory';

export const KEY_BIT: Record<KeyColor, number> = {
  gold: 1,
  silver: 2,
  bronze: 4,
};

export function pointKey(p: Point): string {
  return `${p.x},${p.y}`;
}

export function cellIndex(x: number, y: number, cols: number): number {
  return y * cols + x;
}

export function cloneSnap(s: Snapshot): Snapshot {
  return {
    pos: { x: s.pos.x, y: s.pos.y },
    facing: s.facing,
    t: s.t,
    keys: s.keys,
    openedDoors: s.openedDoors,
    collectedStars: s.collectedStars,
    golden: s.golden,
    brokenFragile: s.brokenFragile.slice(),
    switches: s.switches,
    moves: s.moves,
  };
}
