import { describe, expect, it } from 'vitest';
import { getDailyDateKey, getDailyPuzzle } from './daily';
import { parseBoard, validateBoard } from './engine';
import { clearSolverCache, solve } from './solver';

describe('daily puzzle', () => {
  it(
    'is deterministic for the same date',
    () => {
      const d = new Date(2026, 5, 15);
      const a = getDailyPuzzle(d);
      const b = getDailyPuzzle(d);
      expect(a.grid).toBe(b.grid);
      expect(a.minMoves).toBe(b.minMoves);
      expect(a.id).toBe(`daily-${getDailyDateKey(d)}`);
    },
    60_000,
  );

  it(
    'is solvable in the expected move range',
    () => {
      const d = new Date(2026, 5, 15);
      const a = getDailyPuzzle(d);
      const board = parseBoard(a.grid);
      expect(validateBoard(board)).toEqual([]);
      clearSolverCache();
      const path = solve(board, 55);
      expect(path).not.toBeNull();
      expect(path!.length).toBeGreaterThanOrEqual(8);
      expect(path!.length).toBeLessThanOrEqual(20);
      expect(path!.length).toBe(a.minMoves);
    },
    60_000,
  );
});
