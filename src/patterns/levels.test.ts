import { describe, expect, it } from 'vitest';
import { validatePuzzle } from './engine';
import { PATTERN_LEVELS } from './levels';
import { itemKey } from './rules';
import type { Category, Difficulty } from './types';

describe('PATTERN_LEVELS', () => {
  it('has exactly 36 levels', () => {
    expect(PATTERN_LEVELS).toHaveLength(36);
  });

  it('has unique ids and sequential indices', () => {
    const ids = new Set(PATTERN_LEVELS.map((l) => l.id));
    expect(ids.size).toBe(36);
    PATTERN_LEVELS.forEach((l, i) => {
      expect(l.index).toBe(i);
    });
  });

  it('covers all categories and difficulties', () => {
    const cats = new Set(PATTERN_LEVELS.map((l) => l.category));
    const diffs = new Set(PATTERN_LEVELS.map((l) => l.difficulty));
    const expectedCats: Category[] = [
      'color',
      'shape',
      'number',
      'sizeDirection',
      'mixed',
      'logic',
    ];
    const expectedDiffs: Difficulty[] = ['beginner', 'easy', 'medium', 'hard', 'expert'];
    for (const c of expectedCats) expect(cats.has(c)).toBe(true);
    for (const d of expectedDiffs) expect(diffs.has(d)).toBe(true);
  });

  it('validates every puzzle', () => {
    for (const lvl of PATTERN_LEVELS) {
      const errors = validatePuzzle(lvl);
      expect(errors, `level ${lvl.id}: ${errors.join('; ')}`).toEqual([]);
      expect(lvl.hints.length).toBeGreaterThan(0);
      expect(lvl.explanation.trim().length).toBeGreaterThan(0);
      expect(lvl.distractors.length).toBeGreaterThanOrEqual(2);
      expect(lvl.distractors.length).toBeLessThanOrEqual(3);

      const keys = new Set([itemKey(lvl.answer), ...lvl.distractors.map(itemKey)]);
      expect(keys.size).toBe(1 + lvl.distractors.length);

      const nullCount = lvl.sequence.filter((x) => x === null).length;
      expect(nullCount).toBe(1);
    }
  });
});
