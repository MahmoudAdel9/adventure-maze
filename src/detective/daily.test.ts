import { describe, expect, it } from 'vitest';
import { getDailyCase, getDailyDateKey } from './daily';
import { validateCase } from './engine';
import { isUniqueSolution } from './logic';

describe('getDailyCase', () => {
  it('is deterministic for the same date', () => {
    const d = new Date(2026, 5, 15);
    const a = getDailyCase(d);
    const b = getDailyCase(d);
    expect(a.id).toBe(b.id);
    expect(a.deduction.answerId).toBe(b.deduction.answerId);
    expect(a.title).toBe(b.title);
  });

  it('produces valid unique cases for 60 consecutive days', () => {
    const start = new Date(2026, 0, 1);
    for (let i = 0; i < 60; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const c = getDailyCase(d);
      expect(c.id).toBe(`daily-${getDailyDateKey(d)}`);
      const errors = validateCase(c);
      expect(errors, `${c.id}: ${errors.join('; ')}`).toEqual([]);
      if (c.logic) {
        expect(isUniqueSolution(c.logic)).toBe(true);
      }
    }
  });
});
