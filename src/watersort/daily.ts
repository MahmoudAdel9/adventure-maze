import { mulberry32 } from '../maze/rng';
import { validatePuzzle } from './engine';
import { generateCandidate } from './generate';
import { defaultThresholds, defaultTimeLimit } from './rating';
import { solve } from './solver';
import type { WaterSortLevel } from './types';

const cache = new Map<string, WaterSortLevel>();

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

/** Curated medium fallbacks (solver-verified at authoring time). */
const FALLBACKS: Array<{ capacity: number; bottles: number[][]; minMoves: number }> = [
  {
    capacity: 4,
    bottles: [
      [0, 1, 2, 0],
      [1, 2, 3, 1],
      [2, 3, 0, 2],
      [3, 0, 1, 3],
      [],
      [],
    ],
    minMoves: 12,
  },
  {
    capacity: 4,
    bottles: [
      [3, 0, 2, 1],
      [0, 1, 3, 2],
      [1, 2, 0, 3],
      [2, 3, 1, 0],
      [],
      [],
    ],
    minMoves: 14,
  },
];

export function getDailyDateKey(d = new Date()): string {
  return dateKey(d);
}

/**
 * Deterministic daily puzzle for the given date.
 * Keeps puzzles whose optimal solution is 8–20 moves.
 */
export function getDailyPuzzle(d = new Date()): WaterSortLevel {
  const key = dateKey(d);
  const cached = cache.get(key);
  if (cached) return cached;

  const base = seedFromDate(d);
  const rand = mulberry32(base);

  for (let i = 0; i < 80; i++) {
    const colors = 4 + Math.floor(rand() * 2); // 4 or 5
    const puzzle = generateCandidate({
      colors,
      capacity: 4,
      empty: 2,
      minMoves: 8,
      maxMoves: 20,
      seed: (base + i * 9973) >>> 0,
    });
    if (!puzzle) continue;
    if (validatePuzzle(puzzle).length) continue;

    const path = solve(puzzle, 200_000);
    if (!path || path.length < 8 || path.length > 20) continue;

    const thresholds = defaultThresholds(path.length);
    const level: WaterSortLevel = {
      id: `daily-${key}`,
      index: -1,
      difficulty: 'medium',
      capacity: puzzle.capacity,
      bottles: puzzle.bottles.map((b) => b.slice()),
      minMoves: path.length,
      thresholds,
      extraBottles: 1,
      timeLimitSec: defaultTimeLimit('medium'),
      moveLimit: thresholds.two,
    };
    cache.set(key, level);
    return level;
  }

  const pick = FALLBACKS[base % FALLBACKS.length]!;
  const path = solve(
    { capacity: pick.capacity, bottles: pick.bottles.map((b) => b.slice()) },
    200_000,
  );
  const minMoves = path?.length || pick.minMoves;
  const thresholds = defaultThresholds(minMoves);
  const level: WaterSortLevel = {
    id: `daily-${key}`,
    index: -1,
    difficulty: 'medium',
    capacity: pick.capacity,
    bottles: pick.bottles.map((b) => b.slice()),
    minMoves,
    thresholds,
    extraBottles: 1,
    timeLimitSec: defaultTimeLimit('medium'),
    moveLimit: thresholds.two,
  };
  cache.set(key, level);
  return level;
}
