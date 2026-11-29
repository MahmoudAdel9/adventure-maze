import {
  canPour,
  canonicalKey,
  isBottleComplete,
  isBottleEmpty,
  isSolved,
  pour,
  topRun,
} from './engine';
import type { HintInfo, Puzzle } from './types';

const DEFAULT_BUDGET = 250_000;

/**
 * Admissible heuristic: color-boundary count inside bottles
 * plus colors split across multiple bottles.
 */
export function heuristic(p: Puzzle): number {
  let boundaries = 0;
  const colorBottles = new Map<number, number>();

  for (const bottle of p.bottles) {
    if (isBottleEmpty(bottle) || isBottleComplete(bottle, p.capacity)) continue;
    for (let i = 1; i < bottle.length; i++) {
      if (bottle[i] !== bottle[i - 1]) boundaries++;
    }
    const seen = new Set<number>();
    for (const c of bottle) {
      if (seen.has(c)) continue;
      seen.add(c);
      colorBottles.set(c, (colorBottles.get(c) || 0) + 1);
    }
  }

  let split = 0;
  for (const n of colorBottles.values()) {
    if (n > 1) split += n - 1;
  }

  return Math.max(boundaries, split);
}

function isPointless(p: Puzzle, from: number, to: number): boolean {
  const src = p.bottles[from]!;
  const dst = p.bottles[to]!;
  if (isBottleComplete(src, p.capacity)) return true;

  // Moving an entire single-color bottle into an empty one does nothing useful.
  if (isBottleEmpty(dst)) {
    const run = topRun(src);
    if (run && run.count === src.length) return true;
  }
  return false;
}

function usefulMoves(p: Puzzle): Array<{ from: number; to: number }> {
  const moves: Array<{ from: number; to: number }> = [];
  const n = p.bottles.length;
  for (let from = 0; from < n; from++) {
    for (let to = 0; to < n; to++) {
      if (canPour(p, from, to) !== 'ok') continue;
      if (isPointless(p, from, to)) continue;
      moves.push({ from, to });
    }
  }
  return moves;
}

interface SearchNode {
  puzzle: Puzzle;
  key: string;
  parent: number;
  move: { from: number; to: number } | null;
}

function reconstruct(
  nodes: SearchNode[],
  idx: number,
): Array<{ from: number; to: number }> {
  const path: Array<{ from: number; to: number }> = [];
  let i = idx;
  while (i >= 0 && nodes[i]!.move) {
    path.push(nodes[i]!.move!);
    i = nodes[i]!.parent;
  }
  path.reverse();
  return path;
}

/**
 * BFS shortest path (every pour costs 1). Returns null if unsolvable within budget.
 */
export function solve(
  p: Puzzle,
  budget = DEFAULT_BUDGET,
): Array<{ from: number; to: number }> | null {
  if (isSolved(p)) return [];

  const startKey = canonicalKey(p);
  const nodes: SearchNode[] = [
    { puzzle: p, key: startKey, parent: -1, move: null },
  ];
  const visited = new Set<string>([startKey]);
  let head = 0;

  while (head < nodes.length && head < budget) {
    const cur = nodes[head]!;
    const curIdx = head;
    head++;

    for (const m of usefulMoves(cur.puzzle)) {
      const result = pour(cur.puzzle, m.from, m.to);
      if (!result) continue;
      const key = canonicalKey(result.puzzle);
      if (visited.has(key)) continue;
      visited.add(key);

      const idx = nodes.length;
      nodes.push({
        puzzle: result.puzzle,
        key,
        parent: curIdx,
        move: m,
      });

      if (isSolved(result.puzzle)) return reconstruct(nodes, idx);
    }
  }

  return null;
}

function hintReason(p: Puzzle, from: number, to: number): string {
  const dst = p.bottles[to]!;
  if (isBottleEmpty(dst)) return 'هذه الزجاجة فارغة ويمكنها استقبال اللون';
  const src = p.bottles[from]!;
  const run = topRun(src);
  if (!run) return 'صبّ اللون المتطابق';
  const free = p.capacity - dst.length;
  const amount = Math.min(run.count, free);
  const willComplete =
    dst.every((c) => c === run.color) && dst.length + amount === p.capacity;
  if (willComplete) return 'هذه الصبّة تُكمل الزجاجة بلون واحد';
  return 'اللون العلوي متطابق — يمكنك الصبّ';
}

/** First move of a shortest solution from the current state. */
export function nextMove(p: Puzzle, budget = DEFAULT_BUDGET): HintInfo | null {
  const path = solve(p, budget);
  if (!path || !path.length) return null;
  const m = path[0]!;
  return {
    from: m.from,
    to: m.to,
    reason: hintReason(p, m.from, m.to),
  };
}

export function clearSolverCache(): void {
  // Stateless solver — hook kept for API parity with unblock.
}
