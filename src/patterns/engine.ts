import { shuffle, type MulberryRand } from '../maze/rng';
import { itemKey, itemsEqual } from './rules';
import type { PatternItem, PatternPuzzle } from './types';

export { itemKey, itemsEqual };

export function missingIndex(puzzle: PatternPuzzle): number {
  const idx = puzzle.sequence.findIndex((x) => x === null);
  if (idx < 0) throw new Error(`Puzzle ${puzzle.id} has no missing slot`);
  return idx;
}

export function validatePuzzle(puzzle: PatternPuzzle): string[] {
  const errors: string[] = [];
  const nulls = puzzle.sequence.filter((x) => x === null).length;
  if (nulls !== 1) errors.push(`expected exactly 1 missing slot, got ${nulls}`);
  if (puzzle.distractors.length < 2 || puzzle.distractors.length > 3) {
    errors.push(`distractors must be 2–3, got ${puzzle.distractors.length}`);
  }
  if (!puzzle.hints.length) errors.push('hints empty');
  if (!puzzle.explanation.trim()) errors.push('explanation empty');

  const keys = new Set<string>();
  const answerKey = itemKey(puzzle.answer);
  keys.add(answerKey);
  for (const d of puzzle.distractors) {
    const k = itemKey(d);
    if (keys.has(k)) errors.push(`duplicate choice key: ${k}`);
    keys.add(k);
  }
  return errors;
}

/** Shuffle answer + distractors into choice list. Deterministic with rand. */
export function buildChoices(
  puzzle: PatternPuzzle,
  rand: MulberryRand | (() => number) = Math.random,
): PatternItem[] {
  return shuffle([puzzle.answer, ...puzzle.distractors.map((d) => ({ ...d }))], rand);
}

export function checkAnswer(puzzle: PatternPuzzle, pick: PatternItem): boolean {
  return itemsEqual(puzzle.answer, pick);
}

/** Fill the missing slot with the answer for celebration display. */
export function completedSequence(puzzle: PatternPuzzle): PatternItem[] {
  return puzzle.sequence.map((item) => (item === null ? { ...puzzle.answer } : { ...item }));
}

/** Grey out one distractor (never the answer). Prefer first unused distractor. */
export function pickEliminatedDistractor(
  puzzle: PatternPuzzle,
  alreadyWrong: string[],
): PatternItem | null {
  const wrong = new Set(alreadyWrong);
  for (const d of puzzle.distractors) {
    const k = itemKey(d);
    if (!wrong.has(k)) return { ...d };
  }
  return null;
}
