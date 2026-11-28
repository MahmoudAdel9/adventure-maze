import type {
  DoorEntity,
  Entity,
  GameLevel,
  GateEntity,
  KeyColor,
  ObstacleEntity,
  Point,
  PortalEntity,
  Snapshot,
  StarEntity,
} from '../types';
import { KEY_BIT, cellIndex } from '../types';

export function isBroken(snap: Snapshot, x: number, y: number, cols: number): boolean {
  const idx = cellIndex(x, y, cols);
  return snap.brokenFragile.includes(idx);
}

export function markBroken(snap: Snapshot, x: number, y: number, cols: number): void {
  const idx = cellIndex(x, y, cols);
  if (!snap.brokenFragile.includes(idx)) {
    snap.brokenFragile.push(idx);
  }
}

export function obstaclePos(obs: ObstacleEntity, t: number): Point {
  const path = obs.path;
  const n = path.length;
  if (n === 0) return { x: 0, y: 0 };
  if (n === 1) return { ...path[0]! };

  if (obs.mode === 'loop') {
    return { ...path[t % n]! };
  }

  // pingpong: 0..n-1..1 repeating
  const cycle = (n - 1) * 2;
  const phase = t % cycle;
  const i = phase < n ? phase : cycle - phase;
  return { ...path[i]! };
}

export function obstaclePeriod(obs: ObstacleEntity): number {
  const n = obs.path.length;
  if (n <= 1) return 1;
  return obs.mode === 'loop' ? n : (n - 1) * 2;
}

export function totalObstaclePeriod(entities: Entity[]): number {
  let period = 1;
  for (const e of entities) {
    if (e.kind === 'obstacle') {
      const p = obstaclePeriod(e);
      period = lcm(period, p);
    }
  }
  return period;
}

function gcd(a: number, b: number): number {
  while (b) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a;
}

function lcm(a: number, b: number): number {
  return (a / gcd(a, b)) * b;
}

export function findEntitiesAt(entities: Entity[], pos: Point): Entity[] {
  return entities.filter((e) => {
    if (e.kind === 'obstacle') return false;
    return 'pos' in e && e.pos.x === pos.x && e.pos.y === pos.y;
  });
}

export function getDoors(entities: Entity[]): DoorEntity[] {
  return entities.filter((e): e is DoorEntity => e.kind === 'door');
}

export function getGates(entities: Entity[]): GateEntity[] {
  return entities.filter((e): e is GateEntity => e.kind === 'gate');
}

export function getStars(entities: Entity[]): StarEntity[] {
  return entities.filter((e): e is StarEntity => e.kind === 'star');
}

export function getPortals(entities: Entity[]): PortalEntity[] {
  return entities.filter((e): e is PortalEntity => e.kind === 'portal');
}

export function getObstacles(entities: Entity[]): ObstacleEntity[] {
  return entities.filter((e): e is ObstacleEntity => e.kind === 'obstacle');
}

export function isGateOpen(gate: GateEntity, switches: number): boolean {
  const toggled = (switches & (1 << gate.switchId)) !== 0;
  return gate.openByDefault ? !toggled : toggled;
}

export function isDoorOpen(door: DoorEntity, snap: Snapshot): boolean {
  return (snap.openedDoors & KEY_BIT[door.color]) !== 0;
}

export function hasKey(snap: Snapshot, color: KeyColor): boolean {
  return (snap.keys & KEY_BIT[color]) !== 0;
}

export function consumeKey(snap: Snapshot, color: KeyColor): void {
  snap.keys &= ~KEY_BIT[color];
  snap.openedDoors |= KEY_BIT[color];
}

/** Whether a cell is currently blocked for movement (doors, gates, broken fragile) */
export function isCellBlocked(
  level: GameLevel,
  snap: Snapshot,
  x: number,
  y: number,
): boolean {
  const { cols, rows } = level.maze;
  if (x < 0 || y < 0 || x >= cols || y >= rows) return true;
  if (isBroken(snap, x, y, cols)) return true;

  for (const door of getDoors(level.entities)) {
    if (door.pos.x === x && door.pos.y === y && !isDoorOpen(door, snap)) {
      // Can pass if holding matching key (will unlock on entry)
      if (!hasKey(snap, door.color)) return true;
    }
  }

  for (const gate of getGates(level.entities)) {
    if (gate.pos.x === x && gate.pos.y === y && !isGateOpen(gate, snap.switches)) {
      return true;
    }
  }

  return false;
}

export function makeInitialSnapshot(start: Point): Snapshot {
  return {
    pos: { x: start.x, y: start.y },
    facing: 'E',
    t: 0,
    keys: 0,
    openedDoors: 0,
    collectedStars: 0,
    golden: false,
    brokenFragile: [],
    switches: 0,
    moves: 0,
  };
}
