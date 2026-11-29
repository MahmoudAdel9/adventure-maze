import { mulberry32 } from '../maze/rng';
import { validateLevel } from './engine';
import { BOX_LEVELS, cloneLevelStart } from './levels';
import { defaultThresholds, defaultTimeLimit } from './rating';
import { countPushes, solve } from './solver';
import type { BoxLevel, Dir, Point, Snapshot, Tile } from './types';

const cache = new Map<string, BoxLevel>();

function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function seedFromDate(d: Date): number {
  const key = dateKey(d);
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const DIR_ROT: Record<number, Record<Dir, Dir>> = {
  1: { N: 'E', E: 'S', S: 'W', W: 'N' },
  2: { N: 'S', E: 'W', S: 'N', W: 'E' },
  3: { N: 'W', E: 'N', S: 'E', W: 'S' },
};

function rotateLevel(
  level: BoxLevel,
  turns: number,
): { tiles: Tile[][]; targets: Point[]; start: Snapshot; cols: number; rows: number } {
  const t = ((turns % 4) + 4) % 4;
  if (t === 0) {
    return {
      tiles: level.grid.tiles.map((row) => row.map((c) => ({ ...c }))),
      targets: level.grid.targets.map((p) => ({ ...p })),
      start: cloneLevelStart(level),
      cols: level.grid.cols,
      rows: level.grid.rows,
    };
  }

  const mapPoint = (p: Point, cols: number, rows: number): Point => {
    if (t === 1) return { x: rows - 1 - p.y, y: p.x };
    if (t === 2) return { x: cols - 1 - p.x, y: rows - 1 - p.y };
    return { x: p.y, y: cols - 1 - p.x };
  };

  const cols = t % 2 === 1 ? level.grid.rows : level.grid.cols;
  const rows = t % 2 === 1 ? level.grid.cols : level.grid.rows;
  const tiles: Tile[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ kind: 'floor' as const })),
  );

  for (let y = 0; y < level.grid.rows; y++) {
    for (let x = 0; x < level.grid.cols; x++) {
      const src = level.grid.tiles[y]![x]!;
      const np = mapPoint({ x, y }, level.grid.cols, level.grid.rows);
      const tile: Tile = { ...src };
      if (tile.dir && DIR_ROT[t]) {
        tile.dir = DIR_ROT[t]![tile.dir];
      }
      tiles[np.y]![np.x] = tile;
    }
  }

  const targets = level.grid.targets.map((p) =>
    mapPoint(p, level.grid.cols, level.grid.rows),
  );
  const start = cloneLevelStart(level);
  start.player = mapPoint(start.player, level.grid.cols, level.grid.rows);
  start.boxes = start.boxes.map((b) => mapPoint(b, level.grid.cols, level.grid.rows));

  return { tiles, targets, start, cols, rows };
}

/** Skip levels with moving obstacles — rotation doesn't remap paths. */
const POOL = BOX_LEVELS.map((_, i) => i).filter((i) => {
  const lvl = BOX_LEVELS[i]!;
  if (lvl.grid.obstacles.length) return false;
  const d = lvl.difficulty;
  return d === 'easy' || d === 'medium' || d === 'hard';
});

const FALLBACK = BOX_LEVELS.find((l) => l.difficulty === 'medium' && !l.grid.obstacles.length)!;

export function getDailyDateKey(d = new Date()): string {
  return dateKey(d);
}

export function getDailyPuzzle(d = new Date()): BoxLevel {
  const key = dateKey(d);
  const cached = cache.get(key);
  if (cached) return cached;

  const base = seedFromDate(d);
  const rand = mulberry32(base);

  for (let attempt = 0; attempt < 8; attempt++) {
    const pick = POOL[Math.floor(rand() * POOL.length)] ?? 0;
    const turns = Math.floor(rand() * 4);
    const src = BOX_LEVELS[pick]!;
    const rotated = rotateLevel(src, turns);
    const grid = {
      cols: rotated.cols,
      rows: rotated.rows,
      tiles: rotated.tiles,
      targets: rotated.targets,
      obstacles: [] as BoxLevel['grid']['obstacles'],
      sequence: false,
    };
    if (validateLevel(grid, rotated.start).length) continue;
    const path = solve(grid, rotated.start, 300_000);
    if (!path || path.length < 4) continue;

    const minMoves = path.length;
    const minPushes = countPushes(grid, rotated.start, path);
    const thresholds = defaultThresholds(minMoves, minPushes);
    const level: BoxLevel = {
      id: `daily-${key}`,
      index: -1,
      difficulty: 'medium',
      grid,
      start: rotated.start,
      minMoves,
      minPushes,
      thresholds,
      pushLimit: thresholds.pushes.two,
      timeLimitSec: defaultTimeLimit('medium'),
    };
    cache.set(key, level);
    return level;
  }

  // Fallback: unrotated medium level
  const src = FALLBACK;
  const start = cloneLevelStart(src);
  const thresholds = defaultThresholds(src.minMoves, src.minPushes);
  const level: BoxLevel = {
    id: `daily-${key}`,
    index: -1,
    difficulty: 'medium',
    grid: {
      cols: src.grid.cols,
      rows: src.grid.rows,
      tiles: src.grid.tiles.map((row) => row.map((c) => ({ ...c }))),
      targets: src.grid.targets.map((p) => ({ ...p })),
      obstacles: [],
      sequence: false,
    },
    start,
    minMoves: src.minMoves,
    minPushes: src.minPushes,
    thresholds,
    pushLimit: thresholds.pushes.two,
    timeLimitSec: defaultTimeLimit('medium'),
  };
  cache.set(key, level);
  return level;
}
