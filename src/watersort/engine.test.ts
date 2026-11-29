import { describe, expect, it } from 'vitest';
import {
  canPour,
  canonicalKey,
  clonePuzzle,
  isBottleComplete,
  isSolved,
  pour,
  topRun,
  undoPour,
  validatePuzzle,
} from './engine';
import type { Puzzle } from './types';

function p(capacity: number, bottles: number[][]): Puzzle {
  return { capacity, bottles: bottles.map((b) => b.slice()) };
}

describe('topRun', () => {
  it('returns null for empty', () => {
    expect(topRun([])).toBeNull();
  });

  it('counts contiguous top color', () => {
    expect(topRun([0, 1, 1, 1])).toEqual({ color: 1, count: 3 });
    expect(topRun([2, 2])).toEqual({ color: 2, count: 2 });
    expect(topRun([0, 1, 0])).toEqual({ color: 0, count: 1 });
  });
});

describe('canPour / pour', () => {
  it('pours into empty bottle', () => {
    const puzzle = p(4, [[0, 0], [], [1, 1, 1, 1]]);
    expect(canPour(puzzle, 0, 1)).toBe('ok');
    const result = pour(puzzle, 0, 1)!;
    expect(result.record).toEqual({ from: 0, to: 1, color: 0, count: 2 });
    expect(result.puzzle.bottles[0]).toEqual([]);
    expect(result.puzzle.bottles[1]).toEqual([0, 0]);
  });

  it('pours matching top color with partial capacity', () => {
    const puzzle = p(4, [
      [1, 0, 0, 0],
      [0],
      [],
    ]);
    const result = pour(puzzle, 0, 1)!;
    // 3 units of color 0, but dest has 3 free → pours 3
    expect(result.record.count).toBe(3);
    expect(result.puzzle.bottles[0]).toEqual([1]);
    expect(result.puzzle.bottles[1]).toEqual([0, 0, 0, 0]);
  });

  it('rejects color mismatch and full destination', () => {
    const puzzle = p(4, [
      [0, 0],
      [1, 1],
      [2, 2, 2, 2],
    ]);
    expect(canPour(puzzle, 0, 1)).toBe('colorMismatch');
    expect(canPour(puzzle, 0, 2)).toBe('full');
    expect(pour(puzzle, 0, 1)).toBeNull();
    expect(puzzle.bottles[0]).toEqual([0, 0]); // unchanged
  });

  it('rejects empty source and same bottle', () => {
    const puzzle = p(4, [[], [0]]);
    expect(canPour(puzzle, 0, 1)).toBe('emptySource');
    expect(canPour(puzzle, 1, 1)).toBe('same');
  });

  it('rejects pouring from a completed bottle', () => {
    const puzzle = p(4, [
      [0, 0, 0, 0],
      [],
    ]);
    expect(canPour(puzzle, 0, 1)).toBe('alreadyComplete');
  });
});

describe('isSolved / isBottleComplete', () => {
  it('detects complete bottles and solved puzzles', () => {
    expect(isBottleComplete([0, 0, 0, 0], 4)).toBe(true);
    expect(isBottleComplete([0, 0, 0], 4)).toBe(false);
    expect(isBottleComplete([0, 1, 0, 0], 4)).toBe(false);

    const solved = p(3, [
      [0, 0, 0],
      [1, 1, 1],
      [],
    ]);
    expect(isSolved(solved)).toBe(true);

    const unsolved = p(3, [
      [0, 0],
      [0, 1, 1],
      [],
    ]);
    expect(isSolved(unsolved)).toBe(false);
  });
});

describe('canonicalKey', () => {
  it('ignores bottle order', () => {
    const a = p(4, [[0, 1], [2], []]);
    const b = p(4, [[], [2], [0, 1]]);
    expect(canonicalKey(a)).toBe(canonicalKey(b));
    expect(canonicalKey(a)).not.toBe(canonicalKey(p(4, [[0], [1], [2]])));
  });
});

describe('validatePuzzle', () => {
  it('accepts valid puzzles', () => {
    const puzzle = p(4, [
      [0, 1, 0, 1],
      [1, 0, 1, 0],
      [],
      [],
    ]);
    expect(validatePuzzle(puzzle)).toEqual([]);
  });

  it('rejects wrong color counts and overfill', () => {
    expect(validatePuzzle(p(4, [[0, 0, 0], []]))).toContain(
      'color 0 appears 3 times (need 4)',
    );
    expect(validatePuzzle(p(3, [[0, 0, 0, 0], []]))).toContain(
      'bottle 0 over capacity (4/3)',
    );
  });
});

describe('undoPour', () => {
  it('restores previous bottles exactly', () => {
    const start = p(4, [[0, 0, 1], [1], []]);
    const result = pour(start, 0, 1)!;
    const restored = undoPour(result.puzzle, result.record);
    expect(restored.bottles).toEqual(start.bottles);
  });
});

describe('clonePuzzle', () => {
  it('deep-copies bottles', () => {
    const a = p(4, [[0, 1]]);
    const b = clonePuzzle(a);
    b.bottles[0]!.push(2);
    expect(a.bottles[0]).toEqual([0, 1]);
  });
});
