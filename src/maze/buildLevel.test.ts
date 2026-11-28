import { describe, expect, it } from 'vitest';
import { LEVELS } from '../constants';
import { buildLevel, clearLevelCache } from './buildLevel';
import { rating } from './rating';

describe('buildLevel', () => {
  it(
    'builds every level as solvable with reachable stars/golden',
    () => {
      clearLevelCache();
      for (let i = 0; i < LEVELS.length; i++) {
        const level = buildLevel(i);
        expect(level.optimal, `level ${i} solvable`).toBeGreaterThan(0);

        const starCount = level.entities.filter((e) => e.kind === 'star').length;
        if (starCount > 0) {
          // At least empty-subset or some subset wins
          expect(
            level.optimalBySubset.some((v) => v >= 0),
            `level ${i} has a win subset`,
          ).toBe(true);
        }

        if (level.features.golden) {
          const has = level.entities.some((e) => e.kind === 'goldenCarrot');
          expect(has, `level ${i} places golden`).toBe(true);
        }

        // Monotonic: more stars never have a shorter recorded optimal than 0-subset when both exist
        const base = level.optimalBySubset[0]!;
        if (base >= 0) {
          for (let m = 1; m < 8; m++) {
            const v = level.optimalBySubset[m]!;
            if (v >= 0) {
              expect(v, `level ${i} subset ${m}`).toBeGreaterThanOrEqual(base);
            }
          }
        }
      }
    },
    120_000,
  );

  it('rates performance against star-subset target', () => {
    const subsets = [10, 12, 14, 16, 18, 20, 22, 24];
    expect(rating(10, 0, subsets, 10).stars).toBe(3);
    expect(rating(16, 0, subsets, 10).stars).toBe(1);
    expect(rating(12, 1, subsets, 10).stars).toBe(3);
  });
});
