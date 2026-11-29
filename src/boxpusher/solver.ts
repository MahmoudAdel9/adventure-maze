import { isBoxOnTarget, isSolved, move } from './engine';
import {
  DIRS,
  DX,
  DY,
  type Dir,
  type HintInfo,
  type LevelGrid,
  type Point,
  type Snapshot,
} from './types';

function stateKey(snap: Snapshot, period: number): string {
  const boxes = snap.boxes
    .map((b) => `${b.x},${b.y}`)
    .slice()
    .sort()
    .join(';');
  const t = period > 1 ? snap.t % period : 0;
  return [
    snap.player.x,
    snap.player.y,
    boxes,
    snap.keys,
    snap.openedDoors,
    snap.switches,
    snap.brokenFragile.slice().sort((a, b) => a - b).join(','),
    t,
    snap.sequencePlaced.join(','),
  ].join('|');
}

function obstaclePeriod(grid: LevelGrid): number {
  let p = 1;
  for (const obs of grid.obstacles) {
    const n = obs.path.length;
    if (n <= 1) continue;
    const len = obs.mode === 'pingpong' ? (n - 1) * 2 : n;
    p = lcm(p, len);
  }
  return p;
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

/** Dead-corner: box not on target, both push-away dirs blocked by walls. */
function isDeadCorner(grid: LevelGrid, box: Point): boolean {
  if (isBoxOnTarget(grid, box)) return false;
  const wall = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= grid.cols || y >= grid.rows) return true;
    return grid.tiles[y]![x]!.kind === 'wall';
  };
  const up = wall(box.x, box.y - 1);
  const down = wall(box.x, box.y + 1);
  const left = wall(box.x - 1, box.y);
  const right = wall(box.x + 1, box.y);
  // True corner only: two adjacent walls
  return (
    (up && left) || (up && right) || (down && left) || (down && right)
  );
}

function hasDeadlock(grid: LevelGrid, snap: Snapshot): boolean {
  for (const b of snap.boxes) {
    if (isDeadCorner(grid, b)) return true;
  }
  return false;
}

export interface SolveStep {
  dir: Dir;
}

/**
 * BFS for a shortest move sequence. Returns null if unsolvable within budget.
 */
export function solve(
  grid: LevelGrid,
  start: Snapshot,
  budget = 400_000,
): SolveStep[] | null {
  if (isSolved(grid, start)) return [];
  if (hasDeadlock(grid, start)) return null;

  const period = obstaclePeriod(grid);
  const visited = new Set<string>();
  const queue: Array<{ snap: Snapshot; path: Dir[] }> = [
    { snap: start, path: [] },
  ];
  visited.add(stateKey(start, period));
  let explored = 0;

  while (queue.length) {
    const cur = queue.shift()!;
    explored++;
    if (explored > budget) return null;

    for (const dir of DIRS) {
      const result = move(grid, cur.snap, dir);
      if (!result) continue;
      if (hasDeadlock(grid, result.snap)) continue;
      const key = stateKey(result.snap, period);
      if (visited.has(key)) continue;
      visited.add(key);
      const path = [...cur.path, dir];
      if (isSolved(grid, result.snap)) {
        return path.map((d) => ({ dir: d }));
      }
      queue.push({ snap: result.snap, path });
    }
  }
  return null;
}

/** Count pushes along a solution path. */
export function countPushes(
  grid: LevelGrid,
  start: Snapshot,
  path: SolveStep[],
): number {
  let snap = start;
  let pushes = 0;
  for (const step of path) {
    const r = move(grid, snap, step.dir);
    if (!r) break;
    if (r.pushedBox !== undefined) pushes++;
    snap = r.snap;
  }
  return pushes;
}

function reasonForMove(
  grid: LevelGrid,
  before: Snapshot,
  dir: Dir,
  after: Snapshot,
  pushedBox?: number,
): string {
  if (pushedBox !== undefined) {
    const box = after.boxes[pushedBox]!;
    if (isBoxOnTarget(grid, box)) {
      return 'الزقّة دي هتحط الصندوق على الهدف';
    }
    return 'زُق الصندوق بالاتجاه ده';
  }

  // Moving toward a box to set up a push
  const ahead = {
    x: after.player.x + DX[dir],
    y: after.player.y + DY[dir],
  };
  const boxAhead = after.boxes.find((b) => b.x === ahead.x && b.y === ahead.y);
  if (boxAhead) {
    return 'روح ورا الصندوق عشان تزقه';
  }

  // Stepping onto switch
  const tile = grid.tiles[after.player.y]![after.player.x]!;
  if (tile.kind === 'switch') {
    return 'اقف على الزرار عشان الباب يفتح';
  }
  if (tile.kind === 'key') {
    return 'خد المفتاح عشان الباب يتفتح';
  }
  if (before.keys !== after.keys || before.openedDoors !== after.openedDoors) {
    return 'افتح الباب بالمفتاح';
  }

  return 'اتحرك بالاتجاه ده';
}

/**
 * Next recommended move toward a solution.
 */
export function nextHint(grid: LevelGrid, snap: Snapshot): HintInfo | null {
  if (isSolved(grid, snap)) return null;

  if (hasDeadlock(grid, snap)) {
    return {
      dir: 'N',
      reason: 'الصندوق اتزنق، جرّب ترجع خطوة',
      suggestUndo: true,
    };
  }

  const path = solve(grid, snap, 250_000);
  if (!path || path.length === 0) {
    return {
      dir: 'N',
      reason: 'الصندوق اتزنق، جرّب ترجع خطوة',
      suggestUndo: true,
    };
  }

  const dir = path[0]!.dir;
  const result = move(grid, snap, dir);
  if (!result) {
    return {
      dir,
      reason: 'الصندوق اتزنق، جرّب ترجع خطوة',
      suggestUndo: true,
    };
  }

  const reason = reasonForMove(
    grid,
    snap,
    dir,
    result.snap,
    result.pushedBox,
  );

  let boxFrom: Point | undefined;
  let boxTo: Point | undefined;
  if (result.pushedBox !== undefined) {
    boxFrom = snap.boxes[result.pushedBox];
    boxTo = result.snap.boxes[result.pushedBox];
  }

  return { dir, boxFrom, boxTo, reason };
}
