import { describe, expect, it } from 'vitest';
import { checkAchievements, type ProgressSnapshot } from './achievements';
import { defaultThresholds } from './rules';
import { stars } from './rating';

describe('pattern rating', () => {
  it('gives 3 stars for perfect solve within time', () => {
    const t = defaultThresholds('easy');
    expect(
      stars({ mistakes: 0, hintsUsed: 0, elapsedSec: 20 }, t).stars,
    ).toBe(3);
  });

  it('gives 2 stars with one mistake or one hint', () => {
    const t = defaultThresholds('easy');
    expect(stars({ mistakes: 1, hintsUsed: 0 }, t).stars).toBe(2);
    expect(stars({ mistakes: 0, hintsUsed: 1 }, t).stars).toBe(2);
  });

  it('gives 1 star when over thresholds', () => {
    const t = defaultThresholds('easy');
    expect(stars({ mistakes: 5, hintsUsed: 3 }, t).stars).toBe(1);
  });

  it('drops to 2 stars if over target time even with no mistakes', () => {
    const t = { threeMaxMistakes: 0, twoMaxMistakes: 1, twoMaxHints: 1, targetSec: 30 };
    expect(stars({ mistakes: 0, hintsUsed: 0, elapsedSec: 60 }, t).stars).toBe(2);
  });
});

describe('pattern achievements', () => {
  it('unlocks first-win', () => {
    const progress: ProgressSnapshot = {
      completed: { '0': true },
      stars: { '0': 3 },
      categoriesCompleted: {},
      noHintWins: 1,
      firstTryStreak: 1,
      bestStreak: 1,
      challengeWins: {},
      dailySolved: 0,
      achievements: {},
    };
    const newly = checkAchievements(progress, {
      levelIndex: 0,
      category: 'color',
      difficulty: 'beginner',
      mistakes: 0,
      hintsUsed: 0,
      stars: 3,
      mode: 'normal',
    });
    expect(newly).toContain('first-win');
  });

  it('requires all challenge modes', () => {
    const base: ProgressSnapshot = {
      completed: {},
      stars: {},
      categoriesCompleted: {},
      noHintWins: 0,
      firstTryStreak: 0,
      bestStreak: 0,
      challengeWins: { timed: 1, perfect: 1, nohint: 1 },
      dailySolved: 0,
      achievements: {},
    };
    expect(checkAchievements(base)).not.toContain('all-challenges');
    expect(
      checkAchievements({
        ...base,
        challengeWins: { ...base.challengeWins, mixed: 1 },
      }),
    ).toContain('all-challenges');
  });
});
