import { describe, expect, it } from 'vitest';
import { checkAchievements, type ProgressSnapshot } from './achievements';
import { defaultThresholds, stars } from './rating';

describe('unblock progress logic', () => {
  it('rates moves against thresholds', () => {
    const t = defaultThresholds(8);
    expect(stars(8, t).stars).toBe(3);
    expect(stars(t.two, t).stars).toBe(2);
    expect(stars(100, t).stars).toBe(1);
  });

  it('unlocks first-win and perfect achievements', () => {
    const progress: ProgressSnapshot = {
      completed: { '0': true },
      stars: { '0': 3 },
      best: { '0': 4 },
      noHintWins: 1,
      perfectWins: 1,
      challengeWins: {},
      dailySolved: 0,
      achievements: {},
    };
    const newly = checkAchievements(progress, {
      levelIndex: 0,
      difficulty: 'beginner',
      moves: 4,
      minMoves: 4,
      stars: 3,
      hintsUsed: 0,
      mode: 'normal',
    });
    expect(newly).toContain('first-win');
    expect(newly).toContain('perfect-once');
  });

  it('requires all challenge modes for all-challenges', () => {
    const base: ProgressSnapshot = {
      completed: {},
      stars: {},
      best: {},
      noHintWins: 0,
      perfectWins: 0,
      challengeWins: { limited: 1, perfect: 1, timed: 1 },
      dailySolved: 0,
      achievements: {},
    };
    expect(checkAchievements(base)).not.toContain('all-challenges');
    expect(
      checkAchievements({
        ...base,
        challengeWins: { ...base.challengeWins, daily: 1 },
      }),
    ).toContain('all-challenges');
  });
});
