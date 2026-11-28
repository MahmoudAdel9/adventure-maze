import type { StarThresholds } from './types';

export function stars(moves: number, thresholds: StarThresholds): { stars: number; label: string } {
  if (moves <= thresholds.three) return { stars: 3, label: 'ممتاز' };
  if (moves <= thresholds.two) return { stars: 2, label: 'جيد' };
  return { stars: 1, label: 'أكملت المرحلة' };
}

export function defaultThresholds(minMoves: number): StarThresholds {
  return {
    three: minMoves,
    two: minMoves + Math.max(2, Math.ceil(minMoves * 0.3)),
  };
}

export function defaultTimeLimit(difficulty: string): number {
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
