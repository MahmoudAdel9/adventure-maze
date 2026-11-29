import { describe, expect, it } from 'vitest';
import { validatePuzzle } from './engine';
import { puzzleFromLevel, WATER_SORT_LEVELS } from './levels';
import { solve } from './solver';

describe('water sort levels', () => {
  it('every level validates', () => {
    for (const lvl of WATER_SORT_LEVELS) {
      const puzzle = puzzleFromLevel(lvl);
      expect(validatePuzzle(puzzle), lvl.id).toEqual([]);
      expect(puzzle.capacity).toBe(lvl.capacity);
    }
  });

  it('every level is solvable and minMoves matches the solver', () => {
    for (const lvl of WATER_SORT_LEVELS) {
      const puzzle = puzzleFromLevel(lvl);
      const path = solve(puzzle, 400_000);
      expect(path, `${lvl.id} solvable`).not.toBeNull();
      expect(path!.length, `${lvl.id} minMoves`).toBe(lvl.minMoves);
    }
  }, 180_000);

  it('difficulty tiers do not decrease in minMoves on average', () => {
    const byDiff = new Map<string, number[]>();
    for (const lvl of WATER_SORT_LEVELS) {
      const arr = byDiff.get(lvl.difficulty) || [];
      arr.push(lvl.minMoves);
      byDiff.set(lvl.difficulty, arr);
    }
    const order = ['beginner', 'easy', 'medium', 'hard', 'expert'];
    let prevAvg = 0;
    for (const d of order) {
      const arr = byDiff.get(d)!;
      const avg = arr.reduce((a, b) => a + b, 0) / arr.length;
      expect(avg, d).toBeGreaterThanOrEqual(prevAvg - 0.5);
      prevAvg = avg;
    }
  });
});
