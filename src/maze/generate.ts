import { DIRS, DIR_BITS, DX, DY, E, N, OPPOSITE, S, W } from '../constants';
import type { Dir, Maze } from '../types';
import { mulberry32, shuffle } from './rng';

/**
 * توليد المتاهة
 * 1) خوارزمية التتبع العكسي (DFS) تنحت متاهة "مثالية" —
 *    كل خلية قابلة للوصول، لذا الحل مضمون دائماً.
 * 2) ثم نزيل نسبة loopFactor من الجدران الداخلية المتبقية لخلق
 *    مسارات متفرّعة متعددة مع الإبقاء على نهايات مسدودة.
 */
export function generateMaze(
  cols: number,
  rows: number,
  seed: number,
  loopFactor: number,
): Maze {
  const rand = mulberry32(seed);

  // كل خلية تبدأ بكل الجدران الأربعة
  const cells: number[][] = [];
  for (let y = 0; y < rows; y++) {
    cells[y] = [];
    for (let x = 0; x < cols; x++) {
      cells[y]![x] = N | E | S | W;
    }
  }

  const visited: boolean[][] = [];
  for (let y = 0; y < rows; y++) {
    visited[y] = [];
    for (let x = 0; x < cols; x++) visited[y]![x] = false;
  }

  function carve(cx: number, cy: number) {
    visited[cy]![cx] = true;
    const order = shuffle(DIRS.slice(), rand);
    for (let i = 0; i < order.length; i++) {
      const dir = order[i]!;
      const nx = cx + DX[dir];
      const ny = cy + DY[dir];
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      if (visited[ny]![nx]) continue;
      // إزالة الجدار بين الخليتين
      cells[cy]![cx]! &= ~DIR_BITS[dir];
      cells[ny]![nx]! &= ~OPPOSITE[dir];
      carve(nx, ny);
    }
  }

  carve(0, 0);

  /* نحت حلقات: إزالة جدران داخلية عشوائية لخلق مسارات بديلة */
  const removable: { x: number; y: number; dir: Dir }[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      // جدران الشرق والجنوب فقط لتجنّب العدّ المزدوج
      if (x < cols - 1 && cells[y]![x]! & E) {
        removable.push({ x, y, dir: 'E' });
      }
      if (y < rows - 1 && cells[y]![x]! & S) {
        removable.push({ x, y, dir: 'S' });
      }
    }
  }
  shuffle(removable, rand);
  const toRemove = Math.floor(removable.length * loopFactor);
  for (let r = 0; r < toRemove; r++) {
    const wall = removable[r]!;
    cells[wall.y]![wall.x]! &= ~DIR_BITS[wall.dir];
    const ox = wall.x + DX[wall.dir];
    const oy = wall.y + DY[wall.dir];
    cells[oy]![ox]! &= ~OPPOSITE[wall.dir];
  }

  return { cols, rows, cells };
}
