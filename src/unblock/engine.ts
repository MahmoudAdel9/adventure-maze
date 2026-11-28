import type { Block, Board, Move } from './types';

export const BOARD_SIZE = 6;
/** Target block escapes through the right edge of its row. */
export const EXIT_COL = BOARD_SIZE;

export function cloneBoard(board: Board): Board {
  return {
    size: board.size,
    blocks: board.blocks.map((b) => ({ ...b })),
  };
}

/** Occupancy grid: cell → block id (or null). */
export function occupancy(board: Board): (string | null)[][] {
  const grid: (string | null)[][] = Array.from({ length: board.size }, () =>
    Array.from({ length: board.size }, () => null),
  );
  for (const b of board.blocks) {
    for (let i = 0; i < b.len; i++) {
      const x = b.axis === 'h' ? b.x + i : b.x;
      const y = b.axis === 'v' ? b.y + i : b.y;
      if (x < 0 || y < 0 || x >= board.size || y >= board.size) continue;
      grid[y]![x] = b.id;
    }
  }
  return grid;
}

export function getBlock(board: Board, id: string): Block | undefined {
  return board.blocks.find((b) => b.id === id);
}

export function getTarget(board: Board): Block | undefined {
  return board.blocks.find((b) => b.target);
}

/**
 * How far a block can slide along its axis.
 * Returns { min, max } deltas relative to current position.
 */
export function slideRange(board: Board, id: string): { min: number; max: number } {
  const block = getBlock(board, id);
  if (!block) return { min: 0, max: 0 };

  const occ = occupancy(board);
  let min = 0;
  let max = 0;

  if (block.axis === 'h') {
    // Left
    for (let d = 1; ; d++) {
      const x = block.x - d;
      if (x < 0 || occ[block.y]![x] != null) break;
      min = -d;
    }
    // Right
    for (let d = 1; ; d++) {
      const x = block.x + block.len - 1 + d;
      if (x >= board.size || occ[block.y]![x] != null) break;
      max = d;
    }
  } else {
    // Up
    for (let d = 1; ; d++) {
      const y = block.y - d;
      if (y < 0 || occ[y]![block.x] != null) break;
      min = -d;
    }
    // Down
    for (let d = 1; ; d++) {
      const y = block.y + block.len - 1 + d;
      if (y >= board.size || occ[y]![block.x] != null) break;
      max = d;
    }
  }

  return { min, max };
}

export function applyMove(board: Board, move: Move): Board | null {
  if (move.delta === 0) return null;
  const block = getBlock(board, move.id);
  if (!block) return null;

  const { min, max } = slideRange(board, move.id);
  if (move.delta < min || move.delta > max) return null;

  const next = cloneBoard(board);
  const b = next.blocks.find((x) => x.id === move.id)!;
  if (b.axis === 'h') b.x += move.delta;
  else b.y += move.delta;
  return next;
}

/** Target reaches the exit when its right edge is at the board's right edge. */
export function isSolved(board: Board): boolean {
  const t = getTarget(board);
  if (!t || t.axis !== 'h') return false;
  return t.x + t.len === board.size;
}

/**
 * Parse a 36-char grid string into a Board.
 * `.` empty, `X` target (horizontal), letters A–Z other blocks.
 * Contiguous runs of the same letter form one block; axis from orientation.
 */
export function parseBoard(grid: string, size = BOARD_SIZE): Board {
  if (grid.length !== size * size) {
    throw new Error(`Grid must be ${size * size} chars, got ${grid.length}`);
  }

  const cells: string[][] = [];
  for (let y = 0; y < size; y++) {
    cells.push(grid.slice(y * size, (y + 1) * size).split(''));
  }

  const visited = new Set<string>();
  const blocks: Block[] = [];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const ch = cells[y]![x]!;
      if (ch === '.' || visited.has(`${x},${y}`)) continue;

      // Determine axis: prefer horizontal run
      let hLen = 1;
      while (x + hLen < size && cells[y]![x + hLen] === ch) hLen++;
      let vLen = 1;
      while (y + vLen < size && cells[y + vLen]![x] === ch) vLen++;

      let axis: 'h' | 'v';
      let len: number;
      if (hLen >= 2) {
        axis = 'h';
        len = hLen;
      } else if (vLen >= 2) {
        axis = 'v';
        len = vLen;
      } else {
        throw new Error(`Lone cell '${ch}' at (${x},${y}) — blocks must be length 2+`);
      }

      if (len !== 2 && len !== 3) {
        throw new Error(`Block '${ch}' has invalid length ${len}`);
      }

      for (let i = 0; i < len; i++) {
        const cx = axis === 'h' ? x + i : x;
        const cy = axis === 'v' ? y + i : y;
        visited.add(`${cx},${cy}`);
      }

      blocks.push({
        id: ch === 'X' ? 'X' : ch,
        x,
        y,
        len: len as 2 | 3,
        axis,
        target: ch === 'X',
      });
    }
  }

  if (!blocks.some((b) => b.target)) {
    throw new Error('Board must have a target block (X)');
  }

  // Validate no overlaps via occupancy
  const occ = occupancy({ size, blocks });
  let filled = 0;
  for (const row of occ) for (const c of row) if (c) filled++;
  const expected = blocks.reduce((s, b) => s + b.len, 0);
  if (filled !== expected) {
    throw new Error('Overlapping or malformed blocks in grid');
  }

  return { size, blocks };
}

/** Compact state key for BFS / memoization. */
export function boardKey(board: Board): string {
  return board.blocks
    .map((b) => `${b.id}:${b.x},${b.y}`)
    .sort()
    .join('|');
}

/** All legal single slides (any distance) from the current board. */
export function legalMoves(board: Board): Move[] {
  const moves: Move[] = [];
  for (const b of board.blocks) {
    const { min, max } = slideRange(board, b.id);
    for (let d = min; d <= max; d++) {
      if (d !== 0) moves.push({ id: b.id, delta: d });
    }
  }
  return moves;
}

export function validateBoard(board: Board): string[] {
  const errors: string[] = [];
  const occ = occupancy(board);
  const counts = new Map<string, number>();

  for (const b of board.blocks) {
    if (b.len !== 2 && b.len !== 3) errors.push(`Block ${b.id} bad len`);
    for (let i = 0; i < b.len; i++) {
      const x = b.axis === 'h' ? b.x + i : b.x;
      const y = b.axis === 'v' ? b.y + i : b.y;
      if (x < 0 || y < 0 || x >= board.size || y >= board.size) {
        errors.push(`Block ${b.id} out of bounds`);
      } else {
        counts.set(`${x},${y}`, (counts.get(`${x},${y}`) || 0) + 1);
        if (occ[y]![x] !== b.id) errors.push(`Occupancy mismatch at ${x},${y}`);
      }
    }
  }

  for (const [, n] of counts) {
    if (n > 1) errors.push('Overlap detected');
  }

  const t = getTarget(board);
  if (!t) errors.push('No target');
  else if (t.axis !== 'h') errors.push('Target must be horizontal');

  return errors;
}
