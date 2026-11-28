import { mulberry32 } from '../maze/rng';
import {
  applyMove,
  BOARD_SIZE,
  isSolved,
  legalMoves,
  occupancy,
  parseBoard,
  validateBoard,
} from './engine';
import { defaultThresholds, defaultTimeLimit } from './rating';
import { clearSolverCache, solve } from './solver';
import type { Block, Board, UnblockLevel } from './types';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWYZ';
const cache = new Map<string, UnblockLevel>();

function boardToGrid(board: Board): string {
  const g = Array.from({ length: board.size }, () => Array(board.size).fill('.'));
  for (const b of board.blocks) {
    for (let i = 0; i < b.len; i++) {
      const x = b.axis === 'h' ? b.x + i : b.x;
      const y = b.axis === 'v' ? b.y + i : b.y;
      g[y]![x] = b.id;
    }
  }
  return g.map((r) => r.join('')).join('');
}

function tryPlace(board: Board, block: Block): boolean {
  if (block.axis === 'h') {
    if (block.x < 0 || block.y < 0 || block.x + block.len > board.size || block.y >= board.size) {
      return false;
    }
  } else if (
    block.x < 0 ||
    block.y < 0 ||
    block.y + block.len > board.size ||
    block.x >= board.size
  ) {
    return false;
  }
  const occ = occupancy(board);
  for (let i = 0; i < block.len; i++) {
    const x = block.axis === 'h' ? block.x + i : block.x;
    const y = block.axis === 'v' ? block.y + i : block.y;
    if (occ[y]![x] != null) return false;
  }
  board.blocks.push(block);
  return true;
}

function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function seedFromDate(d: Date): number {
  const key = dateKey(d);
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function generateCandidate(seed: number): Board {
  const rand = mulberry32(seed);
  const board: Board = {
    size: BOARD_SIZE,
    blocks: [
      {
        id: 'X',
        x: Math.floor(rand() * 3),
        y: 2,
        len: 2,
        axis: 'h',
        target: true,
      },
    ],
  };

  const blockCount = 6 + Math.floor(rand() * 3);
  let li = 0;
  let placed = 0;
  let guard = 0;
  while (placed < blockCount && guard++ < 180) {
    const axis = rand() < 0.5 ? 'h' : 'v';
    const len = (rand() < 0.7 ? 2 : 3) as 2 | 3;
    const x = Math.floor(rand() * BOARD_SIZE);
    const y = Math.floor(rand() * BOARD_SIZE);
    const id = LETTERS[li % LETTERS.length]!;
    if (tryPlace(board, { id, x, y, len, axis })) {
      li++;
      placed++;
    }
  }

  for (let s = 0; s < 28; s++) {
    const moves = legalMoves(board);
    if (!moves.length) break;
    const m = moves[Math.floor(rand() * moves.length)]!;
    const next = applyMove(board, m);
    if (next) board.blocks = next.blocks;
  }

  return board;
}

/** Curated fallbacks that solve in 8–20 moves (used if generation fails). */
const FALLBACKS = [
  '.....D....CD..XXC.GGG.CFB.A..FB.A.EE',
  '..BBB...CFA.XXCFA...E.DD..E.GG......',
  '.DD....C..AGECXXAGECB.A.E.BFF.......',
];

export function getDailyDateKey(d = new Date()): string {
  return dateKey(d);
}

/**
 * Deterministic daily puzzle for the given date.
 * Keeps puzzles whose optimal solution is 8–20 moves.
 */
export function getDailyPuzzle(d = new Date()): UnblockLevel {
  const key = dateKey(d);
  const cached = cache.get(key);
  if (cached) return cached;

  const base = seedFromDate(d);
  for (let i = 0; i < 60; i++) {
    const board = generateCandidate(base + i * 9973);
    if (isSolved(board)) continue;
    const grid = boardToGrid(board);
    try {
      const parsed = parseBoard(grid);
      if (validateBoard(parsed).length) continue;
      clearSolverCache();
      const path = solve(parsed, 28);
      if (!path || path.length < 8 || path.length > 20) continue;
      const thresholds = defaultThresholds(path.length);
      const level: UnblockLevel = {
        id: `daily-${key}`,
        index: -1,
        difficulty: 'medium',
        grid,
        minMoves: path.length,
        thresholds,
        timeLimitSec: defaultTimeLimit('medium'),
        moveLimit: thresholds.two,
      };
      cache.set(key, level);
      return level;
    } catch {
      continue;
    }
  }

  const pick = FALLBACKS[base % FALLBACKS.length]!;
  clearSolverCache();
  const path = solve(parseBoard(pick), 40) ?? [];
  const minMoves = path.length || 10;
  const thresholds = defaultThresholds(minMoves);
  const level: UnblockLevel = {
    id: `daily-${key}`,
    index: -1,
    difficulty: 'medium',
    grid: pick,
    minMoves,
    thresholds,
    timeLimitSec: defaultTimeLimit('medium'),
    moveLimit: thresholds.two,
  };
  cache.set(key, level);
  return level;
}
