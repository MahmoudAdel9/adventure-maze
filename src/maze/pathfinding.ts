import { DIRS, DIR_BITS, DX, DY } from '../constants';
import type { Maze, Point } from '../types';

/**
 * البحث بالعرض أولاً (BFS) — أقصر مسار معروف
 * يُستخدم لحساب الهدف (أقل خطوات) واختيار مكان الجزرة الأبعد.
 */
export function bfs(maze: Maze, start: Point): number[][] {
  const { cols, rows } = maze;
  const dist: number[][] = [];
  for (let y = 0; y < rows; y++) {
    dist[y] = [];
    for (let x = 0; x < cols; x++) dist[y]![x] = -1;
  }
  dist[start.y]![start.x] = 0;
  const queue: Point[] = [{ x: start.x, y: start.y }];
  let head = 0;

  while (head < queue.length) {
    const cur = queue[head++]!;
    const walls = maze.cells[cur.y]![cur.x]!;
    for (let i = 0; i < DIRS.length; i++) {
      const dir = DIRS[i]!;
      if (walls & DIR_BITS[dir]) continue; // جدار يمنع المرور
      const nx = cur.x + DX[dir];
      const ny = cur.y + DY[dir];
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      if (dist[ny]![nx] !== -1) continue;
      dist[ny]![nx] = dist[cur.y]![cur.x]! + 1;
      queue.push({ x: nx, y: ny });
    }
  }
  return dist;
}

export function shortestPath(maze: Maze, start: Point, goal: Point): number {
  const dist = bfs(maze, start);
  return dist[goal.y]![goal.x]!;
}

/** اختيار الجزرة في أبعد خلية عن البداية */
export function pickGoal(maze: Maze, start: Point): Point {
  const dist = bfs(maze, start);
  let best = { x: start.x, y: start.y, d: 0 };
  for (let y = 0; y < maze.rows; y++) {
    for (let x = 0; x < maze.cols; x++) {
      if (dist[y]![x]! > best.d) {
        best = { x, y, d: dist[y]![x]! };
      }
    }
  }
  return { x: best.x, y: best.y };
}
