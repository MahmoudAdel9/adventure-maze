import { applyMove, boardKey, isSolved, legalMoves } from './engine';
import type { Board, HintInfo, Move } from './types';

const cache = new Map<string, Move[] | null>();

/**
 * BFS for shortest solution. One move = sliding a block any distance.
 * Returns the list of moves, or null if unsolvable.
 */
export function solve(board: Board, maxDepth = 64): Move[] | null {
  const startKey = boardKey(board);
  if (cache.has(startKey)) return cache.get(startKey)!;

  if (isSolved(board)) {
    cache.set(startKey, []);
    return [];
  }

  type Node = { board: Board; path: Move[] };
  const queue: Node[] = [{ board, path: [] }];
  const seen = new Set<string>([startKey]);

  while (queue.length) {
    const cur = queue.shift()!;
    if (cur.path.length >= maxDepth) continue;

    for (const move of legalMoves(cur.board)) {
      const next = applyMove(cur.board, move);
      if (!next) continue;
      const key = boardKey(next);
      if (seen.has(key)) continue;
      seen.add(key);

      const path = [...cur.path, move];
      if (isSolved(next)) {
        cache.set(startKey, path);
        return path;
      }
      queue.push({ board: next, path });
    }
  }

  cache.set(startKey, null);
  return null;
}

/** First move of an optimal solution from the current board. */
export function hint(board: Board): HintInfo | null {
  const path = solve(board);
  if (!path || path.length === 0) return null;
  const m = path[0]!;
  return { blockId: m.id, delta: m.delta };
}

export function clearSolverCache(): void {
  cache.clear();
}
