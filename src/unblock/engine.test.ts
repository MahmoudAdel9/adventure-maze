import { describe, expect, it } from 'vitest';
import {
  applyMove,
  cloneBoard,
  isSolved,
  parseBoard,
  slideRange,
  validateBoard,
} from './engine';

describe('unblock engine', () => {
  const SIMPLE = ['......', '......', 'XXA...', '..A...', '......', '......'].join('');

  it('parses a simple board', () => {
    const board = parseBoard(SIMPLE);
    expect(validateBoard(board)).toEqual([]);
    expect(board.blocks).toHaveLength(2);
    const t = board.blocks.find((b) => b.target)!;
    expect(t.axis).toBe('h');
    expect(t.len).toBe(2);
  });

  it('computes slide ranges and rejects invalid moves', () => {
    const board = parseBoard(SIMPLE);
    const aRange = slideRange(board, 'A');
    expect(aRange.max).toBeGreaterThan(0);

    expect(applyMove(board, { id: 'A', delta: 99 })).toBeNull();
    expect(applyMove(board, { id: 'X', delta: 1 })).toBeNull(); // blocked by A
  });

  it('applies moves and detects win', () => {
    let board = parseBoard(SIMPLE);
    const { max } = slideRange(board, 'A');
    board = applyMove(board, { id: 'A', delta: max })!;
    expect(isSolved(board)).toBe(false);
    const xRange = slideRange(board, 'X');
    board = applyMove(board, { id: 'X', delta: xRange.max })!;
    expect(isSolved(board)).toBe(true);
  });

  it('cloneBoard isolates history for undo', () => {
    const board = parseBoard(SIMPLE);
    const snap = cloneBoard(board);
    const next = applyMove(board, { id: 'A', delta: slideRange(board, 'A').max })!;
    expect(snap.blocks.find((b) => b.id === 'A')!.y).not.toBe(
      next.blocks.find((b) => b.id === 'A')!.y,
    );
  });
});
