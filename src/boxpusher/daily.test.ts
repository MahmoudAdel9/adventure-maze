import { describe, expect, it } from 'vitest';
import { validateLevel } from './engine';
import { getDailyDateKey, getDailyPuzzle } from './daily';
import { solve } from './solver';

describe('boxpusher daily', () => {
  it('same date yields the same puzzle id', () => {
    const d = new Date('2026-11-29T12:00:00Z');
    const a = getDailyPuzzle(d);
    const b = getDailyPuzzle(d);
    expect(a.id).toBe(b.id);
    expect(getDailyDateKey(d)).toBe('2026-11-29');
  });

  it('daily puzzle validates and is solvable', () => {
    const d = new Date('2026-11-29T12:00:00Z');
    const lvl = getDailyPuzzle(d);
    expect(validateLevel(lvl.grid, lvl.start)).toEqual([]);
    const path = solve(lvl.grid, lvl.start, 400_000);
    expect(path).not.toBeNull();
    expect(path!.length).toBe(lvl.minMoves);
  }, 60_000);
});
