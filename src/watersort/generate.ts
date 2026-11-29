import { mulberry32, shuffle } from '../maze/rng';
import {
  clonePuzzle,
  isBottleComplete,
  isSolved,
  validatePuzzle,
} from './engine';
import { solve } from './solver';
import type { Difficulty, Puzzle } from './types';

export interface GenConfig {
  colors: number;
  capacity: number;
  empty: number;
  minMoves: number;
  maxMoves: number;
  seed: number;
}

export interface TierSpec {
  difficulty: Difficulty;
  colors: number;
  capacity: number;
  empty: number;
  minMoves: number;
  maxMoves: number;
  count: number;
}

/** Tier specs for ~30 curated levels. */
export const TIER_SPECS: TierSpec[] = [
  { difficulty: 'beginner', colors: 2, capacity: 3, empty: 2, minMoves: 2, maxMoves: 8, count: 2 },
  { difficulty: 'beginner', colors: 2, capacity: 4, empty: 2, minMoves: 3, maxMoves: 10, count: 2 },
  { difficulty: 'beginner', colors: 3, capacity: 4, empty: 2, minMoves: 4, maxMoves: 12, count: 2 },
  { difficulty: 'easy', colors: 3, capacity: 4, empty: 2, minMoves: 5, maxMoves: 14, count: 3 },
  { difficulty: 'easy', colors: 4, capacity: 4, empty: 2, minMoves: 6, maxMoves: 16, count: 3 },
  { difficulty: 'medium', colors: 4, capacity: 4, empty: 2, minMoves: 8, maxMoves: 18, count: 3 },
  { difficulty: 'medium', colors: 5, capacity: 4, empty: 2, minMoves: 9, maxMoves: 20, count: 3 },
  { difficulty: 'hard', colors: 5, capacity: 4, empty: 2, minMoves: 10, maxMoves: 22, count: 2 },
  { difficulty: 'hard', colors: 6, capacity: 4, empty: 2, minMoves: 11, maxMoves: 24, count: 2 },
  { difficulty: 'hard', colors: 7, capacity: 4, empty: 2, minMoves: 12, maxMoves: 26, count: 2 },
  { difficulty: 'expert', colors: 7, capacity: 4, empty: 2, minMoves: 13, maxMoves: 28, count: 3 },
  { difficulty: 'expert', colors: 8, capacity: 4, empty: 2, minMoves: 14, maxMoves: 30, count: 3 },
];

function buildUnits(colors: number, capacity: number): number[] {
  const units: number[] = [];
  for (let c = 0; c < colors; c++) {
    for (let i = 0; i < capacity; i++) units.push(c);
  }
  return units;
}

function completedCount(p: Puzzle): number {
  return p.bottles.filter((b) => isBottleComplete(b, p.capacity)).length;
}

/**
 * Shuffle color units into filled bottles + empties.
 */
export function generateCandidate(cfg: GenConfig): Puzzle | null {
  const rand = mulberry32(cfg.seed);
  const units = shuffle(buildUnits(cfg.colors, cfg.capacity), rand);
  const bottles: number[][] = [];
  let idx = 0;
  for (let b = 0; b < cfg.colors; b++) {
    bottles.push(units.slice(idx, idx + cfg.capacity));
    idx += cfg.capacity;
  }
  for (let e = 0; e < cfg.empty; e++) bottles.push([]);
  shuffle(bottles, rand);

  const puzzle: Puzzle = { capacity: cfg.capacity, bottles };
  if (validatePuzzle(puzzle).length) return null;
  if (isSolved(puzzle)) return null;
  // Reject almost-solved starts
  if (completedCount(puzzle) > 0) return null;
  return puzzle;
}

/** @deprecated kept for call-site compatibility — delegates to shuffle. */
export function scrambleFromSolved(
  colors: number,
  capacity: number,
  empty: number,
  _steps: number,
  seed: number,
): Puzzle {
  return (
    generateCandidate({
      colors,
      capacity,
      empty,
      minMoves: 1,
      maxMoves: 99,
      seed,
    }) ?? {
      capacity,
      bottles: [
        ...Array.from({ length: colors }, (_, c) =>
          Array.from({ length: capacity }, () => c),
        ),
        ...Array.from({ length: empty }, () => []),
      ],
    }
  );
}

export interface GeneratedLevel {
  puzzle: Puzzle;
  minMoves: number;
  seed: number;
  difficulty: Difficulty;
}

export function generateForTier(
  tier: TierSpec,
  baseSeed: number,
  attempts = 150,
): GeneratedLevel | null {
  const budget = tier.colors <= 5 ? 150_000 : tier.colors <= 7 ? 250_000 : 350_000;

  for (let i = 0; i < attempts; i++) {
    const seed = (baseSeed + i * 9973) >>> 0;
    const puzzle = generateCandidate({
      colors: tier.colors,
      capacity: tier.capacity,
      empty: tier.empty,
      minMoves: tier.minMoves,
      maxMoves: tier.maxMoves,
      seed,
    });
    if (!puzzle) continue;

    const path = solve(puzzle, budget);
    if (!path) continue;
    if (path.length < tier.minMoves || path.length > tier.maxMoves) continue;

    return {
      puzzle: clonePuzzle(puzzle),
      minMoves: path.length,
      seed,
      difficulty: tier.difficulty,
    };
  }
  return null;
}

export function generateAllLevels(baseSeed = 42): GeneratedLevel[] {
  const out: GeneratedLevel[] = [];
  const seen = new Set<string>();
  let seedCursor = baseSeed;

  for (const tier of TIER_SPECS) {
    let made = 0;
    let guard = 0;
    while (made < tier.count && guard < tier.count * 120) {
      guard++;
      const level = generateForTier(tier, seedCursor);
      seedCursor = (seedCursor + 10007) >>> 0;
      if (!level) continue;
      const key = level.puzzle.bottles.map((b) => b.join(',')).join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(level);
      made++;
      console.error(
        `+ ${tier.difficulty} c=${tier.colors} moves=${level.minMoves} (${made}/${tier.count})`,
      );
    }
    if (made < tier.count) {
      console.error(`! only ${made}/${tier.count} for ${tier.difficulty} c=${tier.colors}`);
    }
  }
  return out;
}
