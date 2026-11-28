import { mulberry32 } from '../maze/rng';
import { generatePuzzle } from './generate';
import type { PatternPuzzle } from './types';

const cache = new Map<string, PatternPuzzle>();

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

export function getDailyDateKey(d = new Date()): string {
  return dateKey(d);
}

/** Deterministic daily pattern puzzle for the given date (medium difficulty). */
export function getDailyPuzzle(d = new Date()): PatternPuzzle {
  const key = dateKey(d);
  const cached = cache.get(key);
  if (cached) return cached;

  const seed = seedFromDate(d);
  const rand = mulberry32(seed);
  const puzzle = generatePuzzle(rand, 'medium');
  const daily: PatternPuzzle = {
    ...puzzle,
    id: `daily-${key}`,
    index: -1,
  };
  cache.set(key, daily);
  return daily;
}
