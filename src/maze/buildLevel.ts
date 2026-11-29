import { LEVELS } from '../constants';
import { makeInitialSnapshot } from '../engine/helpers';
import { solve } from '../engine/solver';
import type { GameLevel, LevelConfig } from '../types';
import { generateMaze } from './generate';
import { placeMechanics } from './place';
import { pickGoal } from './pathfinding';
import { mulberry32 } from './rng';

const cache = new Map<number, GameLevel>();

function tryBuild(cfg: LevelConfig, index: number, attempt: number): GameLevel | null {
  const seed = cfg.seed + attempt * 9973;
  const maze = generateMaze(cfg.cols, cfg.rows, seed, cfg.loopFactor);
  const start = { x: 0, y: 0 };
  const goal = pickGoal(maze, start);
  const rand = mulberry32(seed ^ 0xdeadbeef);
  const { tiles, entities } = placeMechanics(maze, start, goal, cfg.features, rand);

  const initial = makeInitialSnapshot(start);
  const level: GameLevel = {
    levelIndex: index,
    id: cfg.bonus ? `bonus-${index - LEVELS.filter((l) => !l.bonus).length + 1}` : `level-${index + 1}`,
    maze,
    tiles,
    entities,
    start,
    goal,
    initial,
    optimal: -1,
    optimalBySubset: Array.from({ length: 8 }, () => -1),
    features: cfg.features,
    bonus: !!cfg.bonus,
  };

  const result = solve(level);
  if (result.optimal < 0) return null;

  // Stars must be reachable when requested
  if (cfg.features.stars > 0 && !result.starsReachable) return null;
  if (cfg.features.golden && !result.goldenReachable) return null;

  // requireStars: winning without all stars shouldn't be the only option —
  // just ensure all-stars subset is solvable
  if (cfg.features.requireStars) {
    const allMask = (1 << cfg.features.stars) - 1;
    if (result.optimalBySubset[allMask]! < 0) return null;
  }

  level.optimal = result.optimal;
  level.optimalBySubset = result.optimalBySubset;

  // Fill missing subset entries with optimal when subset 0 exists
  // (player may collect fewer stars than any recorded win-with-subset)
  if (level.optimalBySubset[0]! < 0) {
    level.optimalBySubset[0] = result.optimal;
  }

  return level;
}

export function buildLevel(index: number): GameLevel {
  if (cache.has(index)) return cache.get(index)!;

  const cfg = LEVELS[index];
  if (!cfg) {
    throw new Error(`Invalid level index: ${index}`);
  }

  const maxAttempts = 40;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const level = tryBuild(cfg, index, attempt);
    if (level) {
      cache.set(index, level);
      return level;
    }
  }

  // Fallback: features stripped to stars only so the game never soft-locks
  const safeCfg: LevelConfig = {
    ...cfg,
    features: {
      stars: Math.min(3, cfg.features.stars),
      doors: 0,
      portals: 0,
      obstacles: 0,
      fragile: 0,
      slippery: 0,
      oneWay: 0,
      switches: 0,
      golden: false,
    },
  };
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const level = tryBuild(safeCfg, index, attempt + 1000);
    if (level) {
      cache.set(index, level);
      return level;
    }
  }

  // Absolute fallback: bare maze
  const maze = generateMaze(cfg.cols, cfg.rows, cfg.seed, cfg.loopFactor);
  const start = { x: 0, y: 0 };
  const goal = pickGoal(maze, start);
  const tiles = Array.from({ length: maze.rows }, () =>
    Array.from({ length: maze.cols }, () => ({ kind: 'floor' as const })),
  );
  const initial = makeInitialSnapshot(start);
  const level: GameLevel = {
    levelIndex: index,
    id: `level-${index + 1}`,
    maze,
    tiles,
    entities: [],
    start,
    goal,
    initial,
    optimal: 0,
    optimalBySubset: [0, -1, -1, -1, -1, -1, -1, -1],
    features: safeCfg.features,
    bonus: !!cfg.bonus,
  };
  const result = solve(level);
  level.optimal = result.optimal;
  level.optimalBySubset = result.optimalBySubset;
  cache.set(index, level);
  return level;
}

export function clearLevelCache(): void {
  cache.clear();
}

const prewarming = new Set<number>();

/**
 * Build a level during idle time so the next-level tap doesn't block the UI.
 * Safe to call repeatedly; skips work if the level is already cached or queued.
 */
export function prewarmLevel(index: number): void {
  if (!Number.isFinite(index) || index < 0 || index >= LEVELS.length) return;
  if (cache.has(index) || prewarming.has(index)) return;

  prewarming.add(index);
  const run = () => {
    try {
      buildLevel(index);
    } finally {
      prewarming.delete(index);
    }
  };

  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(run, { timeout: 2000 });
  } else {
    setTimeout(run, 0);
  }
}
