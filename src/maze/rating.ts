import type { RatingResult } from '../types';

/**
 * Rating based on the optimal path for the star subset the player collected.
 * Credits extra moves needed for optional stars.
 */
export function rating(
  moves: number,
  collectedStarsMask: number,
  optimalBySubset: number[],
  fallbackOptimal: number,
): RatingResult {
  const mask = collectedStarsMask & 7;
  let target = optimalBySubset[mask] ?? -1;
  if (target < 0) {
    // Fall back to empty-subset or overall optimal
    target = optimalBySubset[0]! >= 0 ? optimalBySubset[0]! : fallbackOptimal;
  }
  if (target < 0) target = moves;

  if (moves <= target) return { stars: 3, label: 'ممتاز' };
  if (moves <= Math.ceil(target * 1.25) + 2) return { stars: 2, label: 'حلو' };
  return { stars: 1, label: 'خلّصت المرحلة' };
}
