import { DIR_BITS, DX, DY } from '../constants';
import type {
  Action,
  Dir,
  GameEvent,
  GameLevel,
  Point,
  Snapshot,
  StepResult,
} from '../types';
import { KEY_BIT, cloneSnap } from '../types';
import {
  consumeKey,
  findEntitiesAt,
  getDoors,
  getGates,
  getObstacles,
  getPortals,
  hasKey,
  isBroken,
  isCellBlocked,
  isDoorOpen,
  isGateOpen,
  markBroken,
  obstaclePos,
} from './helpers';

function canExit(level: GameLevel, snap: Snapshot, from: Point, dir: Dir): boolean {
  const walls = level.maze.cells[from.y]![from.x]!;
  if (walls & DIR_BITS[dir]) return false;

  const tile = level.tiles[from.y]![from.x]!;
  if (tile.kind === 'oneWay' && tile.dir && tile.dir !== dir) return false;

  const nx = from.x + DX[dir];
  const ny = from.y + DY[dir];
  if (nx < 0 || ny < 0 || nx >= level.maze.cols || ny >= level.maze.rows) return false;

  // One-way destination: may only enter while moving in the allowed direction
  const destTile = level.tiles[ny]![nx]!;
  if (destTile.kind === 'oneWay' && destTile.dir && destTile.dir !== dir) {
    return false;
  }

  const door = getDoors(level.entities).find((d) => d.pos.x === nx && d.pos.y === ny);
  if (door && !isDoorOpen(door, snap) && !hasKey(snap, door.color)) return false;

  const gate = getGates(level.entities).find((g) => g.pos.x === nx && g.pos.y === ny);
  if (gate && !isGateOpen(gate, snap.switches)) return false;

  if (isBroken(snap, nx, ny, level.maze.cols)) return false;

  return true;
}

function pickup(level: GameLevel, snap: Snapshot, events: GameEvent[]): void {
  const at = findEntitiesAt(level.entities, snap.pos);
  for (const e of at) {
    if (e.kind === 'star') {
      const bit = 1 << e.id;
      if (!(snap.collectedStars & bit)) {
        snap.collectedStars |= bit;
        events.push('collect-star');
      }
    } else if (e.kind === 'key') {
      const bit = KEY_BIT[e.color];
      if (!(snap.keys & bit) && !(snap.openedDoors & bit)) {
        snap.keys |= bit;
        events.push('collect-key');
      }
    } else if (e.kind === 'goldenCarrot') {
      if (!snap.golden) {
        snap.golden = true;
        events.push('golden');
      }
    }
  }

  // Unlock door on this cell if holding key
  const door = getDoors(level.entities).find(
    (d) => d.pos.x === snap.pos.x && d.pos.y === snap.pos.y,
  );
  if (door && !isDoorOpen(door, snap) && hasKey(snap, door.color)) {
    consumeKey(snap, door.color);
    events.push('unlock');
  }
}

function resolveLanding(
  level: GameLevel,
  snap: Snapshot,
  events: GameEvent[],
  path: Point[],
  leftFrom: Point | null,
): void {
  // Break fragile tile we left
  if (leftFrom) {
    const leftTile = level.tiles[leftFrom.y]![leftFrom.x]!;
    if (leftTile.kind === 'fragile') {
      markBroken(snap, leftFrom.x, leftFrom.y, level.maze.cols);
      events.push('fall');
    }
  }

  // Portal teleport
  const portals = getPortals(level.entities);
  const here = portals.find((p) => p.pos.x === snap.pos.x && p.pos.y === snap.pos.y);
  if (here) {
    const other = portals.find(
      (p) => p.pairId === here.pairId && (p.pos.x !== here.pos.x || p.pos.y !== here.pos.y),
    );
    if (other) {
      snap.pos = { x: other.pos.x, y: other.pos.y };
      path.push({ ...snap.pos });
      events.push('teleport');
    }
  }

  // Switch toggle
  const tile = level.tiles[snap.pos.y]![snap.pos.x]!;
  if (tile.kind === 'switch' && tile.switchId !== undefined) {
    snap.switches ^= 1 << tile.switchId;
    events.push('switch');
  }

  pickup(level, snap, events);
}

function checkObstacleCollision(
  level: GameLevel,
  prevPos: Point,
  newPos: Point,
  newT: number,
): boolean {
  const obstacles = getObstacles(level.entities);
  for (const obs of obstacles) {
    const at = obstaclePos(obs, newT);
    if (at.x === newPos.x && at.y === newPos.y) return true;
    // Swap places: rabbit moved to where obstacle was, obstacle moved to where rabbit was
    const prevObs = obstaclePos(obs, newT - 1);
    if (
      prevObs.x === newPos.x &&
      prevObs.y === newPos.y &&
      at.x === prevPos.x &&
      at.y === prevPos.y
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Pure step: apply one action to a snapshot and return the new state + events.
 * On bump / blocked-obstacle, returns the original snap (cloned) with no move counted.
 */
export function step(level: GameLevel, snapIn: Snapshot, action: Action): StepResult {
  const snap = cloneSnap(snapIn);
  const events: GameEvent[] = [];
  const path: Point[] = [{ ...snap.pos }];

  if (action === 'wait') {
    const prevPos = { ...snap.pos };
    snap.t += 1;
    snap.moves += 1;
    events.push('wait');

    if (checkObstacleCollision(level, prevPos, snap.pos, snap.t)) {
      // Waiting into an obstacle — cancel
      return {
        snap: cloneSnap(snapIn),
        events: ['blocked-obstacle'],
        path: [{ ...snapIn.pos }],
      };
    }

    if (snap.pos.x === level.goal.x && snap.pos.y === level.goal.y) {
      events.push('win');
    }
    return { snap, events, path };
  }

  const dir = action;
  snap.facing = dir;

  if (!canExit(level, snap, snap.pos, dir)) {
    events.push('bump');
    return { snap: cloneSnap(snapIn), events, path: [{ ...snapIn.pos }] };
  }

  const leftFrom = { ...snap.pos };
  let nx = snap.pos.x + DX[dir];
  let ny = snap.pos.y + DY[dir];
  snap.pos = { x: nx, y: ny };
  path.push({ ...snap.pos });
  events.push('step');

  // Slide on slippery tiles
  let sliding = false;
  while (true) {
    const tile = level.tiles[snap.pos.y]![snap.pos.x]!;
    if (tile.kind !== 'slippery') break;
    if (!canExit(level, snap, snap.pos, dir)) break;
    sliding = true;
    nx = snap.pos.x + DX[dir];
    ny = snap.pos.y + DY[dir];
    // Don't slide into a blocked cell
    if (isCellBlocked(level, snap, nx, ny) && !canExit(level, snap, snap.pos, dir)) break;
    snap.pos = { x: nx, y: ny };
    path.push({ ...snap.pos });
  }
  if (sliding) events.push('slide');

  snap.t += 1;
  snap.moves += 1;

  // Tentative resolve then check obstacles — if collision, cancel entire move
  const tentative = cloneSnap(snap);
  const tentEvents: GameEvent[] = [];
  const tentPath = path.slice();
  resolveLanding(level, tentative, tentEvents, tentPath, leftFrom);

  if (checkObstacleCollision(level, leftFrom, tentative.pos, tentative.t)) {
    return {
      snap: cloneSnap(snapIn),
      events: ['blocked-obstacle'],
      path: [{ ...snapIn.pos }],
    };
  }

  // Commit
  Object.assign(snap, {
    pos: tentative.pos,
    facing: tentative.facing,
    t: tentative.t,
    keys: tentative.keys,
    openedDoors: tentative.openedDoors,
    collectedStars: tentative.collectedStars,
    golden: tentative.golden,
    brokenFragile: tentative.brokenFragile,
    switches: tentative.switches,
    moves: tentative.moves,
  });
  events.push(...tentEvents);
  path.length = 0;
  path.push(...tentPath);

  if (snap.pos.x === level.goal.x && snap.pos.y === level.goal.y) {
    events.push('win');
  }

  return { snap, events, path };
}
