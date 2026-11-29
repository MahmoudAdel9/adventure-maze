import {
  cellIndex,
  cloneSnap,
  DIRS,
  DX,
  DY,
  pointKey,
  type Dir,
  type LevelGrid,
  type MoveEvent,
  type MoveResult,
  type MovingObstacle,
  type Point,
  type Snapshot,
  type Tile,
} from './types';

/** Obstacle position at time t. */
export function obstaclePos(obs: MovingObstacle, t: number): Point {
  const n = obs.path.length;
  if (n === 0) return { x: 0, y: 0 };
  if (n === 1) return { ...obs.path[0]! };
  if (obs.mode === 'loop') {
    const i = ((t % n) + n) % n;
    return { ...obs.path[i]! };
  }
  // pingpong: 0..n-1..1..0..
  const period = (n - 1) * 2;
  const k = ((t % period) + period) % period;
  const i = k <= n - 1 ? k : period - k;
  return { ...obs.path[i]! };
}

function inBounds(grid: LevelGrid, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < grid.cols && y < grid.rows;
}

function tileAt(grid: LevelGrid, x: number, y: number): Tile | null {
  if (!inBounds(grid, x, y)) return null;
  return grid.tiles[y]![x]!;
}

function isBroken(snap: Snapshot, x: number, y: number, cols: number): boolean {
  const idx = cellIndex(x, y, cols);
  return snap.brokenFragile.includes(idx);
}

function markBroken(snap: Snapshot, x: number, y: number, cols: number): void {
  const idx = cellIndex(x, y, cols);
  if (!snap.brokenFragile.includes(idx)) snap.brokenFragile.push(idx);
}

function boxIndexAt(snap: Snapshot, x: number, y: number): number {
  return snap.boxes.findIndex((b) => b.x === x && b.y === y);
}

function isBoxAt(snap: Snapshot, x: number, y: number): boolean {
  return boxIndexAt(snap, x, y) >= 0;
}

function obstacleBlocks(
  grid: LevelGrid,
  _snap: Snapshot,
  x: number,
  y: number,
  t: number,
): boolean {
  for (const obs of grid.obstacles) {
    const p = obstaclePos(obs, t);
    if (p.x === x && p.y === y) return true;
  }
  return false;
}

/** Is a switch-door open given current switch bits? Open when bit is set. */
function isDoorOpen(tile: Tile, snap: Snapshot): boolean {
  if (tile.kind !== 'door' || tile.switchId === undefined) return true;
  return (snap.switches & (1 << tile.switchId)) !== 0;
}

/**
 * Can an entity (player or box) enter (x,y) moving in `dir`?
 * Does not consider boxes (caller checks).
 */
function canEnterCell(
  grid: LevelGrid,
  snap: Snapshot,
  x: number,
  y: number,
  dir: Dir,
  t: number,
): boolean {
  if (!inBounds(grid, x, y)) return false;
  if (isBroken(snap, x, y, grid.cols)) return false;
  if (obstacleBlocks(grid, snap, x, y, t)) return false;

  const tile = tileAt(grid, x, y)!;
  if (tile.kind === 'wall') return false;
  if (tile.kind === 'oneWay' && tile.dir && tile.dir !== dir) return false;
  if (tile.kind === 'door' && !isDoorOpen(tile, snap)) return false;
  if (tile.kind === 'keyDoor' && tile.keyId !== undefined) {
    const bit = 1 << tile.keyId;
    const open = (snap.openedDoors & bit) !== 0;
    const hasKey = (snap.keys & bit) !== 0;
    if (!open && !hasKey) return false;
  }
  return true;
}

function findTeleportExit(
  grid: LevelGrid,
  from: Point,
  pairId: number,
): Point | null {
  for (let y = 0; y < grid.rows; y++) {
    for (let x = 0; x < grid.cols; x++) {
      const t = grid.tiles[y]![x]!;
      if (t.kind === 'teleport' && t.pairId === pairId && (x !== from.x || y !== from.y)) {
        return { x, y };
      }
    }
  }
  return null;
}

/**
 * Slide along ice: keep moving in `dir` while on ice and next cell is free.
 * Returns the final position and the path of cells visited (including start).
 */
function slideAlongIce(
  grid: LevelGrid,
  snap: Snapshot,
  start: Point,
  dir: Dir,
  t: number,
  /** Extra occupied cell (e.g. player standing still while box slides). */
  extraBlock?: Point,
): { pos: Point; path: Point[] } {
  const path: Point[] = [{ ...start }];
  let pos = { ...start };
  while (true) {
    const tile = tileAt(grid, pos.x, pos.y);
    if (!tile || tile.kind !== 'ice') break;
    const nx = pos.x + DX[dir];
    const ny = pos.y + DY[dir];
    if (!canEnterCell(grid, snap, nx, ny, dir, t)) break;
    if (isBoxAt(snap, nx, ny)) break;
    if (extraBlock && extraBlock.x === nx && extraBlock.y === ny) break;
    // Don't land on player
    if (snap.player.x === nx && snap.player.y === ny) break;
    pos = { x: nx, y: ny };
    path.push({ ...pos });
  }
  return { pos, path };
}

function applyLandingEffects(
  grid: LevelGrid,
  snap: Snapshot,
  pos: Point,
  leftFrom: Point | null,
  events: MoveEvent[],
  path: Point[],
  /** Don't teleport if something occupies the exit. */
  occupied: (p: Point) => boolean,
): void {
  // Break fragile tile left behind
  if (leftFrom) {
    const left = tileAt(grid, leftFrom.x, leftFrom.y);
    if (left?.kind === 'fragile') {
      markBroken(snap, leftFrom.x, leftFrom.y, grid.cols);
      events.push('fall');
    }
  }

  const tile = tileAt(grid, pos.x, pos.y);
  if (!tile) return;

  // Teleport
  if (tile.kind === 'teleport' && tile.pairId !== undefined) {
    const exit = findTeleportExit(grid, pos, tile.pairId);
    if (exit && !occupied(exit) && canEnterCell(grid, snap, exit.x, exit.y, 'N', snap.t)) {
      // Direction doesn't matter for teleport exit enter check for one-way — use N loosely;
      // re-check without one-way constraint by checking wall/door only.
      const exitTile = tileAt(grid, exit.x, exit.y)!;
      let keyDoorBlocked = false;
      if (exitTile.kind === 'keyDoor' && exitTile.keyId !== undefined) {
        const bit = 1 << exitTile.keyId;
        keyDoorBlocked =
          (snap.openedDoors & bit) === 0 && (snap.keys & bit) === 0;
      }
      const blocked =
        exitTile.kind === 'wall' ||
        isBroken(snap, exit.x, exit.y, grid.cols) ||
        obstacleBlocks(grid, snap, exit.x, exit.y, snap.t) ||
        (exitTile.kind === 'door' && !isDoorOpen(exitTile, snap)) ||
        keyDoorBlocked;
      if (!blocked && !isBoxAt(snap, exit.x, exit.y)) {
        pos.x = exit.x;
        pos.y = exit.y;
        path.push({ ...pos });
        events.push('teleport');
      }
    }
  }

  // Switch
  const landed = tileAt(grid, pos.x, pos.y)!;
  if (landed.kind === 'switch' && landed.switchId !== undefined) {
    snap.switches ^= 1 << landed.switchId;
    events.push('switch');
  }

  // Key pickup (player only — caller gates)
}

function tryPickupKey(grid: LevelGrid, snap: Snapshot, events: MoveEvent[]): void {
  const tile = tileAt(grid, snap.player.x, snap.player.y);
  if (tile?.kind === 'key' && tile.keyId !== undefined) {
    const bit = 1 << tile.keyId;
    if (!(snap.keys & bit) && !(snap.openedDoors & bit)) {
      snap.keys |= bit;
      events.push('key');
    }
  }
  // Unlock key-door on this cell
  if (tile?.kind === 'keyDoor' && tile.keyId !== undefined) {
    const bit = 1 << tile.keyId;
    if (!(snap.openedDoors & bit) && snap.keys & bit) {
      snap.openedDoors |= bit;
      snap.keys &= ~bit;
      events.push('unlock');
    }
  }
}

function advanceObstacles(_grid: LevelGrid, snap: Snapshot): void {
  // Obstacles advance on the shared clock; effectiveObstaclePos handles wait-if-blocked.
  snap.t += 1;
}

/** Effective obstacle position accounting for wait-if-blocked. */
export function effectiveObstaclePos(
  _grid: LevelGrid,
  snap: Snapshot,
  obs: MovingObstacle,
): Point {
  const ideal = obstaclePos(obs, snap.t);
  if (
    (snap.player.x === ideal.x && snap.player.y === ideal.y) ||
    isBoxAt(snap, ideal.x, ideal.y)
  ) {
    return obstaclePos(obs, Math.max(0, snap.t - 1));
  }
  return ideal;
}

function targetsCovered(grid: LevelGrid, snap: Snapshot): number {
  let n = 0;
  for (const t of grid.targets) {
    if (isBoxAt(snap, t.x, t.y)) n++;
  }
  return n;
}

export function isSolved(grid: LevelGrid, snap: Snapshot): boolean {
  if (grid.targets.length === 0) return false;
  if (targetsCovered(grid, snap) < grid.targets.length) return false;
  if (grid.sequence) {
    // All boxes on targets and sequence order respected via sequencePlaced length
    return snap.sequencePlaced.length >= snap.boxes.length;
  }
  return true;
}

export function isBoxOnTarget(grid: LevelGrid, box: Point): boolean {
  return grid.targets.some((t) => t.x === box.x && t.y === box.y);
}

/**
 * Attempt a move. Returns null if invalid (state unchanged).
 */
export function move(
  grid: LevelGrid,
  snap: Snapshot,
  dir: Dir,
): MoveResult | null {
  const next = cloneSnap(snap);
  const events: MoveEvent[] = [];
  const path: Point[] = [{ ...next.player }];
  const from = { ...next.player };
  const nx = from.x + DX[dir];
  const ny = from.y + DY[dir];

  // Tentative next time for obstacle blocking after this move
  const nextT = snap.t + 1;

  if (!canEnterCell(grid, next, nx, ny, dir, nextT)) {
    return null;
  }

  const bi = boxIndexAt(next, nx, ny);
  let pushedBox: number | undefined;
  let boxPath: Point[] | undefined;

  if (bi >= 0) {
    // Try push
    const bx = nx + DX[dir];
    const by = ny + DY[dir];
    if (!canEnterCell(grid, next, bx, by, dir, nextT)) return null;
    if (isBoxAt(next, bx, by)) return null;
    if (next.player.x === bx && next.player.y === by) return null;

    // Move box (possibly slide on ice)
    const boxStart = { x: bx, y: by };
    next.boxes[bi] = { x: bx, y: by };
    // Temporarily move player out of the way for slide occupancy
    next.player = { x: nx, y: ny };

    const boxTile = tileAt(grid, bx, by);
    if (boxTile?.kind === 'ice') {
      const slid = slideAlongIce(grid, next, boxStart, dir, nextT, next.player);
      next.boxes[bi] = slid.pos;
      boxPath = slid.path;
      if (slid.path.length > 1) events.push('slide');
    } else {
      boxPath = [{ ...boxStart }];
    }

    // Fragile under a sliding box: break cells the box left (not the player's cell).
    if (boxPath && boxPath.length > 1) {
      for (let i = 0; i < boxPath.length - 1; i++) {
        const left = boxPath[i]!;
        const lt = tileAt(grid, left.x, left.y);
        if (lt?.kind === 'fragile') {
          markBroken(next, left.x, left.y, grid.cols);
          events.push('fall');
        }
      }
    }

    const boxFinal = next.boxes[bi]!;
    applyLandingEffects(
      grid,
      next,
      boxFinal,
      null,
      events,
      boxPath ?? [boxFinal],
      (p) =>
        isBoxAt(next, p.x, p.y) ||
        (next.player.x === p.x && next.player.y === p.y) ||
        boxIndexAt(next, p.x, p.y) === bi,
    );
    // Fix box position after teleport mutation of boxFinal object
    next.boxes[bi] = { x: boxFinal.x, y: boxFinal.y };

    pushedBox = bi;
    events.push('push');
    next.pushes += 1;

    if (isBoxOnTarget(grid, next.boxes[bi]!)) {
      events.push('boxOnTarget');
      if (grid.sequence) {
        const expected = next.sequencePlaced.length;
        if (bi === expected && !next.sequencePlaced.includes(bi)) {
          next.sequencePlaced.push(bi);
        }
      }
    }

    // Player only advances one cell (even if box slid)
    next.player = { x: nx, y: ny };
    path.push({ ...next.player });
  } else {
    // Walk into empty cell — possibly slide on ice
    next.player = { x: nx, y: ny };
    path.push({ ...next.player });

    const destTile = tileAt(grid, nx, ny);
    if (destTile?.kind === 'ice') {
      const slid = slideAlongIce(grid, next, next.player, dir, nextT);
      next.player = slid.pos;
      for (let i = 1; i < slid.path.length; i++) path.push(slid.path[i]!);
      if (slid.path.length > 1) events.push('slide');
    }
  }

  // Landing effects for player
  applyLandingEffects(
    grid,
    next,
    next.player,
    from,
    events,
    path,
    (p) => isBoxAt(next, p.x, p.y),
  );
  // Sync player if teleport mutated the object in path
  const last = path[path.length - 1]!;
  next.player = { x: last.x, y: last.y };

  // Also break fragile cells the player slid across
  for (let i = 0; i < path.length - 1; i++) {
    const left = path[i]!;
    if (left.x === from.x && left.y === from.y) continue; // already handled
    const lt = tileAt(grid, left.x, left.y);
    if (lt?.kind === 'fragile') {
      markBroken(next, left.x, left.y, grid.cols);
      if (!events.includes('fall')) events.push('fall');
    }
  }

  tryPickupKey(grid, next, events);

  if (pushedBox === undefined) events.push('step');

  next.moves += 1;
  advanceObstacles(grid, next);

  if (isSolved(grid, next)) {
    events.push('allTargets', 'win');
  }

  const uniq: MoveEvent[] = [];
  for (const e of events) {
    if (!uniq.includes(e)) uniq.push(e);
  }

  return {
    snap: next,
    events: uniq,
    path,
    pushedBox,
    boxPath,
  };
}

/** Sequence-order violation: a box sits on a target that isn't next in order. */
export function sequenceViolation(grid: LevelGrid, snap: Snapshot): boolean {
  if (!grid.sequence) return false;
  for (let i = 0; i < snap.boxes.length; i++) {
    const b = snap.boxes[i]!;
    if (!isBoxOnTarget(grid, b)) continue;
    if (!snap.sequencePlaced.includes(i) && i !== snap.sequencePlaced.length) {
      return true;
    }
  }
  return false;
}

// ─── ASCII parsing ───────────────────────────────────────────────────────────

/**
 * Legend:
 *   # wall
 *   (space) or . floor
 *   @ player
 *   + player on target
 *   $ box
 *   * box on target
 *   o target (empty)
 *   ~ ice
 *   = fragile
 *   > < ^ v one-way
 *   A-C teleport pairs (same letter twice)
 *   S switch  D door (matched by appearance order)
 *   K key     G key-door
 *   M moving-obstacle placeholder (path from meta)
 */
export interface ParseMeta {
  obstacles?: Array<{ path: Point[]; mode?: 'loop' | 'pingpong' }>;
  sequence?: boolean;
}

export interface ParsedLevel {
  grid: LevelGrid;
  start: Snapshot;
}

export function parseLevel(rows: string[], meta: ParseMeta = {}): ParsedLevel {
  const height = rows.length;
  const width = Math.max(...rows.map((r) => r.length));
  const tiles: Tile[][] = [];
  const targets: Point[] = [];
  let player: Point | null = null;
  const boxes: Point[] = [];
  const teleports = new Map<string, Point[]>();
  const switches: Point[] = [];
  const doors: Point[] = [];
  const keys: Point[] = [];
  const keyDoors: Point[] = [];
  const mCells: Point[] = [];

  const floor = (): Tile => ({ kind: 'floor' });

  for (let y = 0; y < height; y++) {
    const row = rows[y]!.padEnd(width, ' ');
    const tileRow: Tile[] = [];
    for (let x = 0; x < width; x++) {
      const ch = row[x]!;
      let tile: Tile = floor();
      switch (ch) {
        case '#':
          tile = { kind: 'wall' };
          break;
        case ' ':
        case '.':
          tile = floor();
          break;
        case 'o':
          tile = { kind: 'target', target: true };
          targets.push({ x, y });
          break;
        case '@':
          tile = floor();
          player = { x, y };
          break;
        case '+':
          tile = { kind: 'target', target: true };
          targets.push({ x, y });
          player = { x, y };
          break;
        case '$':
          tile = floor();
          boxes.push({ x, y });
          break;
        case '*':
          tile = { kind: 'target', target: true };
          targets.push({ x, y });
          boxes.push({ x, y });
          break;
        case '~':
          tile = { kind: 'ice' };
          break;
        case '=':
          tile = { kind: 'fragile' };
          break;
        case '^':
          tile = { kind: 'oneWay', dir: 'N' };
          break;
        case 'v':
          tile = { kind: 'oneWay', dir: 'S' };
          break;
        case '>':
          tile = { kind: 'oneWay', dir: 'E' };
          break;
        case '<':
          tile = { kind: 'oneWay', dir: 'W' };
          break;
        case 'S':
          tile = { kind: 'switch', switchId: switches.length };
          switches.push({ x, y });
          break;
        case 'D':
          tile = { kind: 'door', switchId: doors.length };
          doors.push({ x, y });
          break;
        case 'K':
          tile = { kind: 'key', keyId: keys.length };
          keys.push({ x, y });
          break;
        case 'G':
          tile = { kind: 'keyDoor', keyId: keyDoors.length };
          keyDoors.push({ x, y });
          break;
        case 'M':
          tile = floor();
          mCells.push({ x, y });
          break;
        default:
          if (ch >= 'A' && ch <= 'C') {
            tile = { kind: 'teleport', pairId: ch.charCodeAt(0) - 65 };
            const list = teleports.get(ch) || [];
            list.push({ x, y });
            teleports.set(ch, list);
          } else {
            tile = floor();
          }
      }
      tileRow.push(tile);
    }
    tiles.push(tileRow);
  }

  // Match door switchIds to switches by index (door i ↔ switch i)
  for (let i = 0; i < doors.length; i++) {
    const p = doors[i]!;
    tiles[p.y]![p.x]!.switchId = i < switches.length ? i : 0;
  }
  for (let i = 0; i < switches.length; i++) {
    const p = switches[i]!;
    tiles[p.y]![p.x]!.switchId = i;
  }
  // Key doors match keys by index
  for (let i = 0; i < keyDoors.length; i++) {
    const p = keyDoors[i]!;
    tiles[p.y]![p.x]!.keyId = i < keys.length ? i : 0;
  }
  for (let i = 0; i < keys.length; i++) {
    const p = keys[i]!;
    tiles[p.y]![p.x]!.keyId = i;
  }

  if (!player) throw new Error('Level missing player (@)');
  if (boxes.length === 0) throw new Error('Level missing boxes');
  if (targets.length === 0) throw new Error('Level missing targets');
  if (boxes.length !== targets.length) {
    throw new Error(
      `Box/target count mismatch: ${boxes.length} boxes, ${targets.length} targets`,
    );
  }

  const obstacles: MovingObstacle[] = (meta.obstacles || []).map((o, id) => ({
    id,
    path: o.path.map((p) => ({ ...p })),
    mode: o.mode || 'loop',
  }));
  // If M cells exist but no meta paths, treat each M as a stationary obstacle
  if (!obstacles.length && mCells.length) {
    for (let i = 0; i < mCells.length; i++) {
      obstacles.push({ id: i, path: [mCells[i]!], mode: 'loop' });
    }
  }

  const grid: LevelGrid = {
    cols: width,
    rows: height,
    tiles,
    targets,
    obstacles,
    sequence: !!meta.sequence,
  };

  const start: Snapshot = {
    player,
    boxes,
    keys: 0,
    openedDoors: 0,
    switches: 0,
    brokenFragile: [],
    t: 0,
    moves: 0,
    pushes: 0,
    sequencePlaced: [],
  };

  return { grid, start };
}

export function validateLevel(grid: LevelGrid, start: Snapshot): string[] {
  const errs: string[] = [];
  if (!inBounds(grid, start.player.x, start.player.y)) {
    errs.push('player out of bounds');
  }
  if (start.boxes.length !== grid.targets.length) {
    errs.push('boxes/targets mismatch');
  }
  for (const b of start.boxes) {
    if (!inBounds(grid, b.x, b.y)) errs.push(`box out of bounds ${pointKey(b)}`);
    const t = tileAt(grid, b.x, b.y);
    if (t?.kind === 'wall') errs.push(`box in wall ${pointKey(b)}`);
  }
  // Teleport pairs
  const pairs = new Map<number, number>();
  for (let y = 0; y < grid.rows; y++) {
    for (let x = 0; x < grid.cols; x++) {
      const t = grid.tiles[y]![x]!;
      if (t.kind === 'teleport' && t.pairId !== undefined) {
        pairs.set(t.pairId, (pairs.get(t.pairId) || 0) + 1);
      }
    }
  }
  for (const [id, n] of pairs) {
    if (n !== 2) errs.push(`teleport pair ${id} has ${n} pads`);
  }
  return errs;
}

export function cloneGrid(grid: LevelGrid): LevelGrid {
  return {
    cols: grid.cols,
    rows: grid.rows,
    tiles: grid.tiles.map((row) => row.map((t) => ({ ...t }))),
    targets: grid.targets.map((p) => ({ ...p })),
    obstacles: grid.obstacles.map((o) => ({
      ...o,
      path: o.path.map((p) => ({ ...p })),
    })),
    sequence: grid.sequence,
  };
}

/** All legal dirs from a snapshot (for solver). */
export function legalMoves(grid: LevelGrid, snap: Snapshot): Dir[] {
  return DIRS.filter((d) => move(grid, snap, d) !== null);
}
