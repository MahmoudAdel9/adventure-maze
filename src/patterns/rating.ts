import type { StarThresholds } from './types';

export interface RatingInput {
  mistakes: number;
  hintsUsed: number;
  elapsedSec?: number;
}

export function stars(
  input: RatingInput,
  thresholds: StarThresholds,
): { stars: number; label: string } {
  const withinTime =
    thresholds.targetSec == null ||
    input.elapsedSec == null ||
    input.elapsedSec <= thresholds.targetSec;

  if (
    input.mistakes <= thresholds.threeMaxMistakes &&
    input.hintsUsed === 0 &&
    withinTime
  ) {
    return { stars: 3, label: 'برافو!' };
  }

  if (
    input.mistakes <= thresholds.twoMaxMistakes &&
    input.hintsUsed <= thresholds.twoMaxHints
  ) {
    return { stars: 2, label: 'حلو' };
  }

  return { stars: 1, label: 'خلّصت المرحلة' };
}
