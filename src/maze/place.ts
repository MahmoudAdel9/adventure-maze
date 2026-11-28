import { DIRS, DIR_BITS, DX, DY } from '../constants';
import type {
  Dir,
  Entity,
  KeyColor,
  LevelFeatures,
  Maze,
  Point,
  Tile,
} from '../types';
import { bfs } from './pathfinding';
import type { MulberryRand } from './rng';
import { shuffle } from './rng';

const KEY_COLORS: KeyColor[] = ['gold', 'silver', 'bronze'];

function neighbors(maze: Maze, x: number, y: number): Point[] {
  const out: Point[] = [];
  const walls = maze.cells[y]![x]!;
  for (const dir of DIRS) {
    if (walls & DIR_BITS[dir]) continue;
    const nx = x + DX[dir];
    const ny = y + DY[dir];
    if (nx < 0 || ny < 0 || nx >= maze.cols || ny >= maze.rows) continue;
    out.push({ x: nx, y: ny });
  }
  return out;
}

function degree(maze: Maze, x: number, y: number): number {
  return neighbors(maze, x, y).length;
}

function occupiedSet(entities: Entity[], extra: Point[] = []): Set<string> {
  const s = new Set<string>();
  for (const e of entities) {
    if (e.kind === 'obstacle') {
      for (const p of e.path) s.add(`${p.x},${p.y}`);
    } else if ('pos' in e) {
      s.add(`${e.pos.x},${e.pos.y}`);
    }
  }
  for (const p of extra) s.add(`${p.x},${p.y}`);
  return s;
}

function freeCells(
  maze: Maze,
  blocked: Set<string>,
  prefer?: (p: Point) => number,
): Point[] {
  const cells: Point[] = [];
  for (let y = 0; y < maze.rows; y++) {
    for (let x = 0; x < maze.cols; x++) {
      if (blocked.has(`${x},${y}`)) continue;
      cells.push({ x, y });
    }
  }
  if (prefer) {
    cells.sort((a, b) => prefer(b) - prefer(a));
  }
  return cells;
}

function corridorDir(maze: Maze, x: number, y: number): Dir | null {
  const open = DIRS.filter((d) => !(maze.cells[y]![x]! & DIR_BITS[d]));
  if (open.length !== 2) return null;
  const [a, b] = open;
  if (
    (a === 'N' && b === 'S') ||
    (a === 'S' && b === 'N')
  ) {
    return 'S';
  }
  if (
    (a === 'E' && b === 'W') ||
    (a === 'W' && b === 'E')
  ) {
    return 'E';
  }
  return null;
}

function pickPath(
  maze: Maze,
  start: Point,
  length: number,
  rand: MulberryRand,
): Point[] {
  const path: Point[] = [start];
  let prev: Point | null = null;
  for (let i = 0; i < length - 1; i++) {
    const cur = path[path.length - 1]!;
    const opts = neighbors(maze, cur.x, cur.y).filter(
      (n) => !prev || n.x !== prev.x || n.y !== prev.y,
    );
    if (!opts.length) break;
    const next = opts[Math.floor(rand() * opts.length)]!;
    path.push(next);
    prev = cur;
  }
  return path;
}

export interface PlacementResult {
  tiles: Tile[][];
  entities: Entity[];
}

/**
 * Place mechanics onto a generated maze. Heuristics keep optional items
 * off the mandatory path when possible; the solver validates solvability.
 */
export function placeMechanics(
  maze: Maze,
  start: Point,
  goal: Point,
  features: LevelFeatures,
  rand: MulberryRand,
): PlacementResult {
  const tiles: Tile[][] = [];
  for (let y = 0; y < maze.rows; y++) {
    tiles[y] = [];
    for (let x = 0; x < maze.cols; x++) {
      tiles[y]![x] = { kind: 'floor' };
    }
  }

  const entities: Entity[] = [];
  const blocked = occupiedSet(entities, [start, goal]);
  const distFromStart = bfs(maze, start);
  const distFromGoal = bfs(maze, goal);

  // --- Stars in distinct dead-ends ---
  if (features.stars > 0) {
    const deadEnds = freeCells(maze, blocked).filter(
      (p) => degree(maze, p.x, p.y) === 1 && distFromStart[p.y]![p.x]! > 0,
    );
    shuffle(deadEnds, rand);
    // Prefer far dead ends
    deadEnds.sort(
      (a, b) => (distFromStart[b.y]![b.x]! ?? 0) - (distFromStart[a.y]![a.x]! ?? 0),
    );
    let placed = 0;
    for (const p of deadEnds) {
      if (placed >= features.stars) break;
      if (blocked.has(`${p.x},${p.y}`)) continue;
      entities.push({ kind: 'star', id: placed, pos: { ...p } });
      blocked.add(`${p.x},${p.y}`);
      placed++;
    }
    // Fallback: any free far cells
    if (placed < features.stars) {
      const far = freeCells(maze, blocked, (p) => distFromStart[p.y]![p.x]!);
      for (const p of far) {
        if (placed >= features.stars) break;
        entities.push({ kind: 'star', id: placed, pos: { ...p } });
        blocked.add(`${p.x},${p.y}`);
        placed++;
      }
    }
  }

  // --- Doors & keys ---
  for (let i = 0; i < features.doors; i++) {
    const color = KEY_COLORS[i % KEY_COLORS.length]!;
    // Door on a corridor cell midway toward goal
    const candidates = freeCells(maze, blocked).filter((p) => {
      const d = distFromStart[p.y]![p.x]!;
      const g = distFromGoal[p.y]![p.x]!;
      return d > 2 && g > 1 && degree(maze, p.x, p.y) >= 2;
    });
    shuffle(candidates, rand);
    candidates.sort(
      (a, b) =>
        Math.abs(distFromStart[a.y]![a.x]! - distFromGoal[a.y]![a.x]!) -
        Math.abs(distFromStart[b.y]![b.x]! - distFromGoal[b.y]![b.x]!),
    );
    const doorPos = candidates[0];
    if (!doorPos) break;
    entities.push({ kind: 'door', color, pos: { ...doorPos } });
    blocked.add(`${doorPos.x},${doorPos.y}`);

    // Key in a branch not requiring the door (cells whose path doesn't need door —
    // approximate: place key in a dead end closer to start than the door)
    const keyCandidates = freeCells(maze, blocked).filter((p) => {
      const d = distFromStart[p.y]![p.x]!;
      return d > 0 && d < distFromStart[doorPos.y]![doorPos.x]! && degree(maze, p.x, p.y) === 1;
    });
    shuffle(keyCandidates, rand);
    let keyPos = keyCandidates[0];
    if (!keyPos) {
      const any = freeCells(maze, blocked).filter(
        (p) => distFromStart[p.y]![p.x]! > 0 && distFromStart[p.y]![p.x]! < distFromStart[doorPos.y]![doorPos.x]!,
      );
      shuffle(any, rand);
      keyPos = any[0];
    }
    if (keyPos) {
      entities.push({ kind: 'key', color, pos: { ...keyPos } });
      blocked.add(`${keyPos.x},${keyPos.y}`);
    }
  }

  // --- Portals (pairs of far cells) ---
  for (let i = 0; i < features.portals; i++) {
    const free = freeCells(maze, blocked, (p) => distFromStart[p.y]![p.x]!);
    if (free.length < 2) break;
    const a = free[0]!;
    // Pick farthest from a
    let best = free[1]!;
    let bestD = -1;
    for (const p of free.slice(1)) {
      const d = Math.abs(p.x - a.x) + Math.abs(p.y - a.y);
      if (d > bestD) {
        bestD = d;
        best = p;
      }
    }
    entities.push({ kind: 'portal', pairId: i, pos: { ...a } });
    entities.push({ kind: 'portal', pairId: i, pos: { ...best } });
    blocked.add(`${a.x},${a.y}`);
    blocked.add(`${best.x},${best.y}`);
  }

  // --- Slippery tiles on straight corridors ---
  {
    const corridors = freeCells(maze, blocked).filter(
      (p) => corridorDir(maze, p.x, p.y) !== null,
    );
    shuffle(corridors, rand);
    let n = 0;
    for (const p of corridors) {
      if (n >= features.slippery) break;
      if (tiles[p.y]![p.x]!.kind !== 'floor') continue;
      tiles[p.y]![p.x] = { kind: 'slippery' };
      n++;
    }
  }

  // --- One-way tiles ---
  {
    const corridors = freeCells(maze, blocked).filter(
      (p) => corridorDir(maze, p.x, p.y) !== null,
    );
    shuffle(corridors, rand);
    let n = 0;
    for (const p of corridors) {
      if (n >= features.oneWay) break;
      if (tiles[p.y]![p.x]!.kind !== 'floor') continue;
      const dir = corridorDir(maze, p.x, p.y)!;
      // Prefer pointing toward goal
      const towardGoal =
        distFromGoal[p.y + DY[dir]]?.[p.x + DX[dir]] !== undefined &&
        (distFromGoal[p.y + DY[dir]]![p.x + DX[dir]]! ?? 999) <
          (distFromGoal[p.y]![p.x]! ?? 999);
      const opp: Dir = dir === 'E' ? 'W' : dir === 'W' ? 'E' : dir === 'N' ? 'S' : 'N';
      tiles[p.y]![p.x] = { kind: 'oneWay', dir: towardGoal ? dir : opp };
      n++;
    }
  }

  // --- Fragile tiles (not on start/goal, not sole path if possible) ---
  {
    const candidates = freeCells(maze, blocked).filter(
      (p) =>
        tiles[p.y]![p.x]!.kind === 'floor' &&
        distFromStart[p.y]![p.x]! > 1 &&
        distFromGoal[p.y]![p.x]! > 1,
    );
    shuffle(candidates, rand);
    let n = 0;
    for (const p of candidates) {
      if (n >= features.fragile) break;
      tiles[p.y]![p.x] = { kind: 'fragile' };
      n++;
    }
  }

  // --- Switches & gates ---
  for (let i = 0; i < features.switches; i++) {
    const free = freeCells(maze, blocked).filter(
      (p) => tiles[p.y]![p.x]!.kind === 'floor',
    );
    shuffle(free, rand);
    const switchPos = free.find(
      (p) => distFromStart[p.y]![p.x]! > 1,
    );
    if (!switchPos) break;
    tiles[switchPos.y]![switchPos.x] = { kind: 'switch', switchId: i };
    blocked.add(`${switchPos.x},${switchPos.y}`);

    // Gate on path toward goal
    const gateCandidates = freeCells(maze, blocked).filter((p) => {
      const d = distFromStart[p.y]![p.x]!;
      const g = distFromGoal[p.y]![p.x]!;
      return d > 2 && g > 1 && tiles[p.y]![p.x]!.kind === 'floor';
    });
    shuffle(gateCandidates, rand);
    const gatePos = gateCandidates[0];
    if (gatePos) {
      entities.push({
        kind: 'gate',
        switchId: i,
        openByDefault: false,
        pos: { ...gatePos },
      });
      blocked.add(`${gatePos.x},${gatePos.y}`);
    }
  }

  // --- Moving obstacles ---
  for (let i = 0; i < features.obstacles; i++) {
    const free = freeCells(maze, blocked).filter(
      (p) => degree(maze, p.x, p.y) >= 2 && distFromStart[p.y]![p.x]! > 2,
    );
    shuffle(free, rand);
    const startObs = free[0];
    if (!startObs) break;
    const path = pickPath(maze, startObs, 3 + Math.floor(rand() * 2), rand);
    if (path.length < 2) continue;
    // Don't block start/goal permanently
    if (path.some((p) => (p.x === start.x && p.y === start.y) || (p.x === goal.x && p.y === goal.y))) {
      continue;
    }
    entities.push({
      kind: 'obstacle',
      id: i,
      path,
      mode: rand() < 0.5 ? 'loop' : 'pingpong',
    });
    for (const p of path) blocked.add(`${p.x},${p.y}`);
  }

  // --- Golden carrot in deepest dead end ---
  if (features.golden) {
    const deadEnds = freeCells(maze, blocked).filter(
      (p) => degree(maze, p.x, p.y) === 1 && distFromStart[p.y]![p.x]! > 0,
    );
    deadEnds.sort(
      (a, b) => (distFromStart[b.y]![b.x]! ?? 0) - (distFromStart[a.y]![a.x]! ?? 0),
    );
    const pos = deadEnds[0] ?? freeCells(maze, blocked, (p) => distFromStart[p.y]![p.x]!)[0];
    if (pos) {
      entities.push({ kind: 'goldenCarrot', pos: { ...pos } });
    }
  }

  return { tiles, entities };
}
