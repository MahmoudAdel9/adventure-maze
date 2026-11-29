import { describe, expect, it } from 'vitest';
import { isSolved, pour } from './engine';
import { heuristic, nextMove, solve } from './solver';
import type { Puzzle } from './types';

function p(capacity: number, bottles: number[][]): Puzzle {
  return { capacity, bottles: bottles.map((b) => b.slice()) };
}

describe('solve', () => {
  it('returns empty path for solved puzzle', () => {
    const puzzle = p(3, [
      [0, 0, 0],
      [1, 1, 1],
      [],
    ]);
    expect(solve(puzzle)).toEqual([]);
  });

  it('solves a tiny 2-color puzzle optimally', () => {
    // Two colors mixed, two empties — classic starter
    const puzzle = p(3, [
      [0, 1, 0],
      [1, 0, 1],
      [],
      [],
    ]);
    const path = solve(puzzle);
    expect(path).not.toBeNull();
    expect(path!.length).toBeGreaterThan(0);

    let cur = puzzle;
    for (const m of path!) {
      const r = pour(cur, m.from, m.to);
      expect(r).not.toBeNull();
      cur = r!.puzzle;
    }
    expect(isSolved(cur)).toBe(true);
  });

  it('solves a partial-pour case', () => {
    const puzzle = p(4, [
      [0, 0, 1, 1],
      [1, 1, 0, 0],
      [],
      [],
    ]);
    const path = solve(puzzle);
    expect(path).not.toBeNull();
    let cur = puzzle;
    for (const m of path!) {
      cur = pour(cur, m.from, m.to)!.puzzle;
    }
    expect(isSolved(cur)).toBe(true);
  });
});

describe('nextMove', () => {
  it('returns a valid first step toward a solution', () => {
    const puzzle = p(3, [
      [0, 1, 0],
      [1, 0, 1],
      [],
      [],
    ]);
    const hint = nextMove(puzzle);
    expect(hint).not.toBeNull();
    expect(hint!.reason.length).toBeGreaterThan(0);
    const r = pour(puzzle, hint!.from, hint!.to);
    expect(r).not.toBeNull();
  });

  it('returns null when already solved', () => {
    expect(
      nextMove(
        p(3, [
          [0, 0, 0],
          [],
        ]),
      ),
    ).toBeNull();
  });
});

describe('heuristic', () => {
  it('is zero for solved puzzles', () => {
    expect(
      heuristic(
        p(3, [
          [0, 0, 0],
          [1, 1, 1],
          [],
        ]),
      ),
    ).toBe(0);
  });

  it('is positive for mixed bottles', () => {
    expect(
      heuristic(
        p(4, [
          [0, 1, 0, 1],
          [1, 0, 1, 0],
          [],
          [],
        ]),
      ),
    ).toBeGreaterThan(0);
  });
});
