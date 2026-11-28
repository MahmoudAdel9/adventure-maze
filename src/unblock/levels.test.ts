import { describe, expect, it } from 'vitest';
import { parseBoard, validateBoard } from './engine';
import { UNBLOCK_LEVELS } from './levels';
import { clearSolverCache, solve } from './solver';

describe('unblock levels', () => {
  it('every level parses without overlaps and has a horizontal target', () => {
    for (const lvl of UNBLOCK_LEVELS) {
      const board = parseBoard(lvl.grid);
      expect(validateBoard(board), lvl.id).toEqual([]);
      const t = board.blocks.find((b) => b.target);
      expect(t?.axis, lvl.id).toBe('h');
    }
  });

  it('every level is solvable and minMoves matches the solver', () => {
    for (const lvl of UNBLOCK_LEVELS) {
      clearSolverCache();
      const board = parseBoard(lvl.grid);
      const path = solve(board, 80);
      expect(path, `${lvl.id} solvable`).not.toBeNull();
      expect(path!.length, `${lvl.id} minMoves`).toBe(lvl.minMoves);
    }
  }, 120_000);

  it('difficulty tiers do not decrease in minMoves on average', () => {
    const byDiff = new Map<string, number[]>();
    for (const lvl of UNBLOCK_LEVELS) {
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
