import type { ChallengeMode, StarThresholds } from './types';

export interface RatingInput {
  mistakes: number;
  hintsUsed: number;
  actions?: number;
  elapsedSec?: number;
  mode?: ChallengeMode;
}

export function stars(
  input: RatingInput,
  thresholds: StarThresholds,
): { stars: number; label: string } {
  const challengeMode = input.mode === 'timed' || input.mode === 'quick';

  const withinTime =
    !challengeMode ||
    thresholds.targetSec == null ||
    input.elapsedSec == null ||
    input.elapsedSec <= thresholds.targetSec;

  const withinActions =
    !challengeMode ||
    input.actions == null ||
    input.actions <= thresholds.parActions;

  if (
    input.mistakes <= thresholds.threeMaxMistakes &&
    input.hintsUsed === 0 &&
    withinTime &&
    withinActions
  ) {
    return { stars: 3, label: 'ممتاز' };
  }

  if (
    input.mistakes <= thresholds.twoMaxMistakes &&
    input.hintsUsed <= thresholds.twoMaxHints
  ) {
    return { stars: 2, label: 'جيد' };
  }

  return { stars: 1, label: 'أكملت القضية' };
}
