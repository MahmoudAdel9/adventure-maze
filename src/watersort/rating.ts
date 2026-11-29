import type { Difficulty, StarThresholds } from './types';

export const RATING_CONFIG = {
  /** Using an extra bottle caps the star rating at this value. */
  extraBottleCapsStars: 2 as number | null,
  /** Extra moves allowed beyond minMoves for a 3-star rating. */
  threeStarSlack: (minMoves: number) => Math.max(1, Math.ceil(minMoves * 0.15)),
};

export function stars(
  moves: number,
  thresholds: StarThresholds,
  opts?: { extraUsed?: number },
): { stars: number; label: string } {
  let rating: number;
  let label: string;
  if (moves <= thresholds.three) {
    rating = 3;
    label = 'برافو';
  } else if (moves <= thresholds.two) {
    rating = 2;
    label = 'حلو';
  } else {
    rating = 1;
    label = 'خلّصت المرحلة';
  }

  const cap = RATING_CONFIG.extraBottleCapsStars;
  if (cap != null && (opts?.extraUsed ?? 0) > 0 && rating > cap) {
    rating = cap;
    if (rating === 2) label = 'حلو';
  }

  return { stars: rating, label };
}

export function defaultThresholds(minMoves: number): StarThresholds {
  const three = minMoves + RATING_CONFIG.threeStarSlack(minMoves);
  return {
    three,
    two: three + Math.max(3, Math.ceil(minMoves * 0.35)),
  };
}

export function defaultTimeLimit(difficulty: Difficulty | string): number {
  switch (difficulty) {
    case 'beginner':
      return 90;
    case 'easy':
      return 120;
    case 'medium':
      return 150;
    case 'hard':
      return 180;
    case 'expert':
      return 240;
    default:
      return 120;
  }
}

export function defaultExtraBottles(difficulty: Difficulty | string): number {
  switch (difficulty) {
    case 'beginner':
    case 'easy':
      return 2;
    case 'medium':
    case 'hard':
      return 1;
    case 'expert':
      return 1;
    default:
      return 1;
  }
}
