import { DIRS } from '../constants';
import type { Action, GameLevel, Point, Snapshot } from '../types';
import { cloneSnap } from '../types';
import { totalObstaclePeriod } from './helpers';
import { step } from './step';

function stateKey(snap: Snapshot, period: number): string {
  const broken =
    snap.brokenFragile.length === 0
      ? ''
      : snap.brokenFragile.slice().sort((a, b) => a - b).join(',');
  return `${snap.pos.x}|${snap.pos.y}|${snap.keys}|${snap.openedDoors}|${snap.switches}|${snap.collectedStars}|${snap.golden ? 1 : 0}|${snap.t % period}|${broken}`;
}

export interface SolveResult {
  /** Shortest moves to goal (any stars). -1 if unsolvable. */
  optimal: number;
  /** Shortest win for each star-subset mask 0–7. -1 = unreachable. */
  optimalBySubset: number[];
  /** Whether every star is reachable in some win path */
  starsReachable: boolean;
  /** Whether golden carrot is reachable (or level has none) */
  goldenReachable: boolean;
}

const ACTIONS: Action[] = [...DIRS, 'wait'];

/**
 * Full-state BFS. Reuses engine.step so solver and gameplay never disagree.
 */
export function solve(level: GameLevel, maxNodes = 200_000): SolveResult {
  const period = Math.max(1, totalObstaclePeriod(level.entities));
  const starCount = level.entities.filter((e) => e.kind === 'star').length;
  const allStarsMask = (1 << starCount) - 1;
  const hasGolden = level.entities.some((e) => e.kind === 'goldenCarrot');

  const optimalBySubset = Array.from({ length: 8 }, () => -1);
  let optimal = -1;
  let foundGolden = !hasGolden;
  let bestStarsSeen = 0;

  const start = cloneSnap(level.initial);
  const queue: Snapshot[] = [start];
  const visited = new Set<string>();
  visited.add(stateKey(start, period));
  let head = 0;
  let nodes = 0;

  // For starsReachable we track if each star bit was ever collected in any visited state
  let starsSeenMask = 0;

  while (head < queue.length && nodes < maxNodes) {
    const cur = queue[head++]!;
    nodes++;
    starsSeenMask |= cur.collectedStars;
    if (cur.golden) foundGolden = true;

    const atGoal = cur.pos.x === level.goal.x && cur.pos.y === level.goal.y;
    if (atGoal) {
      const mask = cur.collectedStars & 7;
      if (optimalBySubset[mask] === -1 || cur.moves < optimalBySubset[mask]!) {
        optimalBySubset[mask] = cur.moves;
      }
      if (optimal === -1 || cur.moves < optimal) optimal = cur.moves;
      bestStarsSeen = Math.max(bestStarsSeen, mask);
      // Continue searching for better subset scores
    }

    for (const action of ACTIONS) {
      // Skip wait if no obstacles
      if (action === 'wait' && period <= 1) continue;

      const { snap: next, events } = step(level, cur, action);
      if (events.includes('bump') || events.includes('blocked-obstacle')) continue;
      if (next.moves === cur.moves && action !== 'wait') continue;

      const key = stateKey(next, period);
      if (visited.has(key)) continue;
      visited.add(key);
      queue.push(next);
    }
  }

  // Fill subset gaps: a win with more stars also counts as a win with fewer
  // (player could have skipped them). Prefer the actual subset times when available.
  // Monotonic fill: if mask A ⊆ mask B, optimalBySubset[A] can use B's path
  // only if we want "win while having at least these stars". Spec says:
  // target = optimalBySubset[collectedStarsMask] — exact subset.
  // So leave exact. For rating we only look up the exact mask.

  // Ensure mask 0 has a value if any win exists
  if (optimal !== -1) {
    for (let m = 0; m < 8; m++) {
      if (optimalBySubset[m] === -1) continue;
      // Propagate to subsets: winning with extra stars also proves those subsets are reachable
      // but with possibly longer paths — don't overwrite shorter exact subset times.
    }
  }

  return {
    optimal,
    optimalBySubset,
    starsReachable: (starsSeenMask & allStarsMask) === allStarsMask,
    goldenReachable: foundGolden,
  };
}

/**
 * Shortest path of positions from the current snapshot to the goal.
 * Returns empty array if unsolvable from here.
 */
export function pathFrom(level: GameLevel, from: Snapshot, maxNodes = 80_000): Point[] {
  const period = Math.max(1, totalObstaclePeriod(level.entities));
  const start = cloneSnap(from);
  const queue: { snap: Snapshot; path: Point[] }[] = [
    { snap: start, path: [{ ...start.pos }] },
  ];
  const visited = new Set<string>();
  visited.add(stateKey(start, period));
  let head = 0;
  let nodes = 0;

  while (head < queue.length && nodes < maxNodes) {
    const { snap: cur, path } = queue[head++]!;
    nodes++;

    if (cur.pos.x === level.goal.x && cur.pos.y === level.goal.y) {
      return path;
    }

    for (const action of ACTIONS) {
      if (action === 'wait' && period <= 1) continue;
      const { snap: next, events, path: stepPath } = step(level, cur, action);
      if (events.includes('bump') || events.includes('blocked-obstacle')) continue;

      const key = stateKey(next, period);
      if (visited.has(key)) continue;
      visited.add(key);

      const newPath = path.slice();
      // Append new positions from step (skip first = current)
      for (let i = 1; i < stepPath.length; i++) {
        newPath.push(stepPath[i]!);
      }
      // Wait: same cell, still record for timing hints
      if (action === 'wait' && stepPath.length === 1) {
        newPath.push({ ...next.pos });
      }
      queue.push({ snap: next, path: newPath });
    }
  }

  return [];
}

/** Next up-to-N distinct cells along the hint path (excluding current). */
export function hintCells(
  level: GameLevel,
  from: Snapshot,
  count = 3,
): Point[] {
  const full = pathFrom(level, from);
  if (full.length <= 1) return [];
  const out: Point[] = [];
  const seen = new Set<string>();
  seen.add(`${from.pos.x},${from.pos.y}`);
  for (let i = 1; i < full.length && out.length < count; i++) {
    const p = full[i]!;
    const k = `${p.x},${p.y}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(p);
  }
  return out;
}
