import type { RatingResult } from '../types';

export function rating(steps: number, optimal: number): RatingResult {
  if (steps <= optimal) return { stars: 3, label: 'ممتاز' };
  if (steps <= Math.ceil(optimal * 1.5)) return { stars: 2, label: 'جيد' };
  return { stars: 1, label: 'أكملت المرحلة' };
}
