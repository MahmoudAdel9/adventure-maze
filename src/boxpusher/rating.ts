import type { Difficulty, StarThresholds } from './types';

export const RATING_CONFIG = {
  /** Using a hint caps stars at this value. */
  hintCapsStars: 2 as number | null,
  threeStarMoveSlack: (minMoves: number) => Math.max(2, Math.ceil(minMoves * 0.2)),
  threeStarPushSlack: (minPushes: number) => Math.max(1, Math.ceil(minPushes * 0.25)),
};

export function rateStars(
  moves: number,
  pushes: number,
  thresholds: StarThresholds,
  opts?: { hintsUsed?: number },
): { stars: number; label: string } {
  let rating: number;
  let label: string;

  if (moves <= thresholds.moves.three && pushes <= thresholds.pushes.three) {
    rating = 3;
    label = 'برافو';
  } else if (moves <= thresholds.moves.two && pushes <= thresholds.pushes.two) {
    rating = 2;
    label = 'حلو';
  } else {
    rating = 1;
    label = 'خلّصت المرحلة';
  }

  const cap = RATING_CONFIG.hintCapsStars;
  if (cap != null && (opts?.hintsUsed ?? 0) > 0 && rating > cap) {
    rating = cap;
    if (rating === 2) label = 'حلو';
  }

  return { stars: rating, label };
}

export function defaultThresholds(
  minMoves: number,
  minPushes: number,
): StarThresholds {
  const moveThree = minMoves + RATING_CONFIG.threeStarMoveSlack(minMoves);
  const pushThree = minPushes + RATING_CONFIG.threeStarPushSlack(minPushes);
  return {
    moves: {
      three: moveThree,
      two: moveThree + Math.max(4, Math.ceil(minMoves * 0.4)),
    },
    pushes: {
      three: pushThree,
      two: pushThree + Math.max(2, Math.ceil(minPushes * 0.5)),
    },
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

export function defaultPushLimit(minPushes: number): number {
  return minPushes + Math.max(2, Math.ceil(minPushes * 0.5));
}
