import { describe, expect, it } from 'vitest';
import { DETECTIVE_CASES, MARATHON_CASES } from './cases';
import {
  allKeyCluesFound,
  canOpenSolve,
  createPlayState,
  simulateFullInvestigation,
  submitAnswer,
  submitProof,
  validateCase,
} from './engine';
import type { Category, Difficulty } from './types';

describe('DETECTIVE_CASES', () => {
  it('has exactly 21 cases', () => {
    expect(DETECTIVE_CASES).toHaveLength(21);
  });

  it('has unique ids and sequential indices', () => {
    const ids = new Set(DETECTIVE_CASES.map((c) => c.id));
    expect(ids.size).toBe(21);
    DETECTIVE_CASES.forEach((c, i) => {
      expect(c.index).toBe(i);
    });
  });

  it('covers all categories and difficulties', () => {
    const cats = new Set(DETECTIVE_CASES.map((c) => c.category));
    const diffs = new Set(DETECTIVE_CASES.map((c) => c.difficulty));
    const expectedCats: Category[] = [
      'missing',
      'whodunit',
      'spotDiff',
      'followClues',
      'evidence',
      'truth',
      'hidden',
    ];
    const expectedDiffs: Difficulty[] = ['beginner', 'easy', 'medium', 'hard', 'expert'];
    for (const c of expectedCats) expect(cats.has(c)).toBe(true);
    for (const d of expectedDiffs) expect(diffs.has(d)).toBe(true);
  });

  it('has 3 cases per category', () => {
    const counts: Record<string, number> = {};
    for (const c of DETECTIVE_CASES) {
      counts[c.category] = (counts[c.category] || 0) + 1;
    }
    for (const n of Object.values(counts)) expect(n).toBe(3);
  });

  it('validates every case', () => {
    for (const c of DETECTIVE_CASES) {
      const errors = validateCase(c);
      expect(errors, `case ${c.id}: ${errors.join('; ')}`).toEqual([]);
    }
  });

  it('is solvable after full investigation with answer then proof', () => {
    for (const c of DETECTIVE_CASES) {
      const discovered = simulateFullInvestigation(c);
      let state = createPlayState(c);
      state = { ...state, discovered, stageDone: true };
      expect(allKeyCluesFound(c, state), c.id).toBe(true);
      expect(canOpenSolve(c, state), c.id).toBe(true);

      const ans = submitAnswer(c, state, c.deduction.answerId);
      expect(ans.correct, `${c.id} answer`).toBe(true);
      expect(ans.state.phase).toBe('proof');

      const proofId = c.deduction.proofClueIds[0]!;
      const proof = submitProof(c, ans.state, proofId);
      expect(proof.correct, `${c.id} proof`).toBe(true);

      const wrongProof = c.clues.find(
        (x) => !c.deduction.proofClueIds.includes(x.id) && discovered.includes(x.id),
      );
      if (wrongProof) {
        const bad = submitProof(c, ans.state, wrongProof.id);
        expect(bad.correct, `${c.id} wrong proof`).toBe(false);
      }
    }
  });

  it('has a marathon of 3 distinct cases', () => {
    expect(MARATHON_CASES).toHaveLength(3);
    const ids = new Set(MARATHON_CASES.map((c) => c.id));
    expect(ids.size).toBe(3);
    for (const c of MARATHON_CASES) {
      expect(validateCase(c)).toEqual([]);
    }
  });
});
