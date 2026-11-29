import { describe, expect, it } from 'vitest';
import { isSolved, validatePuzzle } from './engine';
import { getDailyDateKey, getDailyPuzzle } from './daily';
import { solve } from './solver';

describe('water sort daily', () => {
  it('is deterministic for a given date', () => {
    const d = new Date('2026-11-29T12:00:00Z');
    const a = getDailyPuzzle(d);
    const b = getDailyPuzzle(d);
    expect(a.id).toBe(b.id);
    expect(a.bottles).toEqual(b.bottles);
    expect(getDailyDateKey(d)).toBe('2026-11-29');
  });

  it('produces a solvable validated puzzle', () => {
    const d = new Date('2026-06-15T12:00:00Z');
    const level = getDailyPuzzle(d);
    const puzzle = {
      capacity: level.capacity,
      bottles: level.bottles.map((b) => b.slice()),
    };
    expect(validatePuzzle(puzzle)).toEqual([]);
    expect(isSolved(puzzle)).toBe(false);
    const path = solve(puzzle, 250_000);
    expect(path).not.toBeNull();
    expect(path!.length).toBe(level.minMoves);
  }, 60_000);
});
