import { describe, expect, it } from 'vitest';
import { isUniqueSolution, solve } from './logic';
import type { ChainLogic, FilterLogic, TruthLogic } from './types';

describe('solve filter', () => {
  const base: FilterLogic = {
    kind: 'filter',
    candidates: [
      { id: 'a', attrs: { color: 'red', hat: 'yes' } },
      { id: 'b', attrs: { color: 'blue', hat: 'yes' } },
      { id: 'c', attrs: { color: 'red', hat: 'no' } },
    ],
    clues: [
      { attr: 'color', value: 'red' },
      { attr: 'hat', value: 'yes' },
    ],
    answerId: 'a',
  };

  it('finds the unique matching candidate', () => {
    expect(solve(base)).toEqual(['a']);
    expect(isUniqueSolution(base)).toBe(true);
  });

  it('rejects ambiguous filter sets', () => {
    const amb: FilterLogic = {
      ...base,
      clues: [{ attr: 'color', value: 'red' }],
      answerId: 'a',
    };
    expect(solve(amb).sort()).toEqual(['a', 'c']);
    expect(isUniqueSolution(amb)).toBe(false);
  });

  it('supports negate', () => {
    const neg: FilterLogic = {
      ...base,
      clues: [
        { attr: 'color', value: 'red' },
        { attr: 'hat', value: 'yes', negate: true },
      ],
      answerId: 'c',
    };
    expect(solve(neg)).toEqual(['c']);
    expect(isUniqueSolution(neg)).toBe(true);
  });
});

describe('solve truth', () => {
  const base: TruthLogic = {
    kind: 'truth',
    answers: ['cookie', 'cake', 'apple'],
    statements: [
      { speakerId: 'sara', claims: 'cookie' },
      { speakerId: 'omar', claims: 'cake' },
      { speakerId: 'lina', claims: 'cookie' },
    ],
    truthCount: 2,
    answerId: 'cookie',
  };

  it('finds the answer that matches the truth count', () => {
    expect(solve(base)).toEqual(['cookie']);
    expect(isUniqueSolution(base)).toBe(true);
  });

  it('rejects when multiple answers fit', () => {
    const amb: TruthLogic = {
      kind: 'truth',
      answers: ['a', 'b'],
      statements: [
        { speakerId: 'x', claims: 'a' },
        { speakerId: 'y', claims: 'b' },
      ],
      truthCount: 1,
      answerId: 'a',
    };
    expect(solve(amb).sort()).toEqual(['a', 'b']);
    expect(isUniqueSolution(amb)).toBe(false);
  });
});

describe('solve chain', () => {
  it('accepts a valid path ending at answer', () => {
    const chain: ChainLogic = {
      kind: 'chain',
      path: ['note', 'key', 'box'],
      answerId: 'box',
    };
    expect(solve(chain)).toEqual(['box']);
    expect(isUniqueSolution(chain)).toBe(true);
  });

  it('rejects path that does not end at answer', () => {
    const bad: ChainLogic = {
      kind: 'chain',
      path: ['note', 'key'],
      answerId: 'box',
    };
    expect(solve(bad)).toEqual([]);
    expect(isUniqueSolution(bad)).toBe(false);
  });

  it('rejects cycles', () => {
    const cyc: ChainLogic = {
      kind: 'chain',
      path: ['a', 'b', 'a'],
      answerId: 'a',
    };
    expect(solve(cyc)).toEqual([]);
  });
});
