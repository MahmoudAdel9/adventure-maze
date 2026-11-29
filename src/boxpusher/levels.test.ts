import { describe, expect, it } from 'vitest';
import { validateLevel } from './engine';
import { BOX_LEVELS } from './levels';
import { countPushes, solve } from './solver';

describe('boxpusher levels', () => {
  it('every level validates', () => {
    for (const lvl of BOX_LEVELS) {
      expect(validateLevel(lvl.grid, lvl.start), lvl.id).toEqual([]);
      expect(lvl.start.boxes.length).toBe(lvl.grid.targets.length);
    }
  });

  it('every level is solvable and stats match the solver', () => {
    for (const lvl of BOX_LEVELS) {
      const path = solve(lvl.grid, lvl.start, 1_000_000);
      expect(path, `${lvl.id} solvable`).not.toBeNull();
      expect(path!.length, `${lvl.id} minMoves`).toBe(lvl.minMoves);
      expect(countPushes(lvl.grid, lvl.start, path!), `${lvl.id} minPushes`).toBe(
        lvl.minPushes,
      );
    }
  }, 300_000);

  it('difficulty tiers do not decrease in minMoves on average', () => {
    const byDiff = new Map<string, number[]>();
    for (const lvl of BOX_LEVELS) {
      const arr = byDiff.get(lvl.difficulty) || [];
      arr.push(lvl.minMoves);
      byDiff.set(lvl.difficulty, arr);
    }
    const order = ['beginner', 'easy', 'medium', 'hard', 'expert'];
    let prevAvg = 0;
    for (const d of order) {
      const arr = byDiff.get(d)!;
      const avg = arr.reduce((a, b) => a + b, 0) / arr.length;
      expect(avg, d).toBeGreaterThanOrEqual(prevAvg - 1);
      prevAvg = avg;
    }
  });
});
