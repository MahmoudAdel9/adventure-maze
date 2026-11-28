import { describe, expect, it } from 'vitest';
import { getDailyDateKey, getDailyPuzzle } from './daily';
import { validatePuzzle } from './engine';
import { buildChallengeQueue, generatePuzzleFromSeed } from './generate';
import type { Difficulty } from './types';

const DIFFS: Difficulty[] = ['beginner', 'easy', 'medium', 'hard', 'expert'];

describe('pattern generator', () => {
  it('produces valid puzzles for many seeds and difficulties', () => {
    for (const diff of DIFFS) {
      for (let seed = 0; seed < 20; seed++) {
        const p = generatePuzzleFromSeed(seed * 997 + DIFFS.indexOf(diff), diff);
        const errors = validatePuzzle(p);
        expect(errors, `seed ${seed} ${diff}: ${errors.join('; ')}`).toEqual([]);
        expect(p.difficulty).toBe(diff);
      }
    }
  });

  it('is deterministic for a given seed', () => {
    const a = generatePuzzleFromSeed(42, 'medium');
    const b = generatePuzzleFromSeed(42, 'medium');
    expect(a.sequence).toEqual(b.sequence);
    expect(a.answer).toEqual(b.answer);
    expect(a.distractors).toEqual(b.distractors);
  });

  it('builds challenge queues of expected length', () => {
    const q = buildChallengeQueue(123, 'perfect', 8);
    expect(q).toHaveLength(8);
    for (const p of q) {
      expect(validatePuzzle(p)).toEqual([]);
    }
  });

  it('daily puzzle is stable for a given date', () => {
    const d = new Date(2026, 2, 15);
    const a = getDailyPuzzle(d);
    const b = getDailyPuzzle(d);
    expect(a.id).toBe(`daily-${getDailyDateKey(d)}`);
    expect(a).toEqual(b);
    expect(validatePuzzle(a)).toEqual([]);
  });
});
