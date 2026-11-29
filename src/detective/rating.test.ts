import { describe, expect, it } from 'vitest';
import { stars } from './rating';
import type { StarThresholds } from './types';

const t: StarThresholds = {
  threeMaxMistakes: 0,
  twoMaxMistakes: 2,
  twoMaxHints: 1,
  parActions: 8,
  targetSec: 120,
};

describe('stars', () => {
  it('gives 3 for perfect normal run ignoring actions', () => {
    expect(
      stars({ mistakes: 0, hintsUsed: 0, actions: 40, elapsedSec: 300, mode: 'normal' }, t),
    ).toEqual({ stars: 3, label: 'ممتاز' });
  });

  it('still gives 3 with many actions in normal mode', () => {
    expect(stars({ mistakes: 0, hintsUsed: 0, actions: 99, mode: 'normal' }, t).stars).toBe(3);
  });

  it('drops to 2 with one hint', () => {
    expect(stars({ mistakes: 0, hintsUsed: 1, mode: 'normal' }, t).stars).toBe(2);
  });

  it('gives 1 with many mistakes', () => {
    expect(stars({ mistakes: 5, hintsUsed: 3, mode: 'normal' }, t)).toEqual({
      stars: 1,
      label: 'أكملت القضية',
    });
  });

  it('respects actions in quick mode', () => {
    expect(
      stars({ mistakes: 0, hintsUsed: 0, actions: 20, mode: 'quick' }, t).stars,
    ).toBe(2);
  });

  it('respects time in timed mode', () => {
    expect(
      stars({ mistakes: 0, hintsUsed: 0, actions: 5, elapsedSec: 200, mode: 'timed' }, t)
        .stars,
    ).toBe(2);
  });
});
