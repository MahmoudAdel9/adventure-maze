import type {
  ColorKey,
  PatternItem,
  PatternPuzzle,
  RotationDeg,
  ShapeKind,
  SizeKey,
  StarThresholds,
} from './types';

export function cloneItem(item: PatternItem): PatternItem {
  return { ...item };
}

export function itemKey(item: PatternItem): string {
  return [
    item.shape ?? '',
    item.color ?? '',
    item.size ?? '',
    item.rotation ?? '',
    item.value ?? '',
  ].join('|');
}

export function itemsEqual(a: PatternItem, b: PatternItem): boolean {
  return itemKey(a) === itemKey(b);
}

/** Repeat a unit forever and take `length` items; punch a hole at `missingAt`. */
export function repeatUnit(
  unit: PatternItem[],
  length: number,
  missingAt: number,
): { full: PatternItem[]; sequence: (PatternItem | null)[]; answer: PatternItem } {
  if (!unit.length) throw new Error('unit empty');
  const full: PatternItem[] = [];
  for (let i = 0; i < length; i++) {
    full.push(cloneItem(unit[i % unit.length]!));
  }
  return punch(full, missingAt);
}

export function arithmetic(
  start: number,
  step: number,
  length: number,
  missingAt: number,
  extras?: Partial<PatternItem>,
): { full: PatternItem[]; sequence: (PatternItem | null)[]; answer: PatternItem } {
  const full: PatternItem[] = [];
  for (let i = 0; i < length; i++) {
    full.push({ value: start + step * i, ...extras });
  }
  return punch(full, missingAt);
}

export function geometric(
  start: number,
  ratio: number,
  length: number,
  missingAt: number,
  extras?: Partial<PatternItem>,
): { full: PatternItem[]; sequence: (PatternItem | null)[]; answer: PatternItem } {
  const full: PatternItem[] = [];
  let v = start;
  for (let i = 0; i < length; i++) {
    full.push({ value: v, ...extras });
    v *= ratio;
  }
  return punch(full, missingAt);
}

/** Steps cycle through `steps` array, e.g. [+2, +1] → 1,3,4,6,7… */
export function alternatingSteps(
  start: number,
  steps: number[],
  length: number,
  missingAt: number,
  extras?: Partial<PatternItem>,
): { full: PatternItem[]; sequence: (PatternItem | null)[]; answer: PatternItem } {
  if (!steps.length) throw new Error('steps empty');
  const full: PatternItem[] = [{ value: start, ...extras }];
  let v = start;
  for (let i = 1; i < length; i++) {
    v += steps[(i - 1) % steps.length]!;
    full.push({ value: v, ...extras });
  }
  return punch(full, missingAt);
}

/** Growing differences: start, start+1, start+1+2, start+1+2+3… e.g. 1,2,4,7,11 */
export function growingStep(
  start: number,
  length: number,
  missingAt: number,
  extras?: Partial<PatternItem>,
): { full: PatternItem[]; sequence: (PatternItem | null)[]; answer: PatternItem } {
  const full: PatternItem[] = [{ value: start, ...extras }];
  let v = start;
  for (let i = 1; i < length; i++) {
    v += i;
    full.push({ value: v, ...extras });
  }
  return punch(full, missingAt);
}

export function rotate(
  base: PatternItem,
  stepDeg: number,
  length: number,
  missingAt: number,
): { full: PatternItem[]; sequence: (PatternItem | null)[]; answer: PatternItem } {
  const start = (base.rotation ?? 0) as number;
  const full: PatternItem[] = [];
  for (let i = 0; i < length; i++) {
    const rot = normalizeRot(start + stepDeg * i);
    full.push({ ...base, rotation: rot });
  }
  return punch(full, missingAt);
}

/**
 * Zip independent property streams into one item sequence.
 * Each stream is an array of partial items of equal length.
 */
export function combine(
  streams: Partial<PatternItem>[][],
  missingAt: number,
): { full: PatternItem[]; sequence: (PatternItem | null)[]; answer: PatternItem } {
  if (!streams.length) throw new Error('no streams');
  const length = streams[0]!.length;
  for (const s of streams) {
    if (s.length !== length) throw new Error('stream length mismatch');
  }
  const full: PatternItem[] = [];
  for (let i = 0; i < length; i++) {
    const item: PatternItem = {};
    for (const stream of streams) {
      Object.assign(item, stream[i]);
    }
    full.push(item);
  }
  return punch(full, missingAt);
}

export function punch(
  full: PatternItem[],
  missingAt: number,
): { full: PatternItem[]; sequence: (PatternItem | null)[]; answer: PatternItem } {
  if (missingAt < 0 || missingAt >= full.length) {
    throw new Error(`missingAt ${missingAt} out of range`);
  }
  const answer = cloneItem(full[missingAt]!);
  const sequence: (PatternItem | null)[] = full.map((item, i) =>
    i === missingAt ? null : cloneItem(item),
  );
  return { full, sequence, answer };
}

function normalizeRot(deg: number): RotationDeg {
  const n = ((deg % 360) + 360) % 360;
  const allowed: RotationDeg[] = [0, 45, 90, 135, 180, 225, 270, 315];
  let best: RotationDeg = 0;
  let bestDist = Infinity;
  for (const a of allowed) {
    const d = Math.abs(a - n);
    if (d < bestDist) {
      bestDist = d;
      best = a;
    }
  }
  return best;
}

// ——— Distractor helpers ———

export function distractorsFromCycle(
  unit: PatternItem[],
  answer: PatternItem,
  count = 3,
): PatternItem[] {
  const out: PatternItem[] = [];
  const seen = new Set([itemKey(answer)]);
  // Shifted next item in cycle
  for (let shift = 1; shift < unit.length + 2 && out.length < count; shift++) {
    const cand = cloneItem(unit[shift % unit.length]!);
    const k = itemKey(cand);
    if (!seen.has(k)) {
      seen.add(k);
      out.push(cand);
    }
  }
  return out;
}

export function distractorsArithmetic(
  answerValue: number,
  step: number,
  count = 3,
  extras?: Partial<PatternItem>,
): PatternItem[] {
  const candidates = [
    answerValue + step,
    answerValue - step,
    answerValue + step * 2,
    answerValue - 1,
    answerValue + 1,
    answerValue * 2,
  ];
  const out: PatternItem[] = [];
  const seen = new Set([String(answerValue)]);
  for (const v of candidates) {
    if (out.length >= count) break;
    if (seen.has(String(v))) continue;
    seen.add(String(v));
    out.push({ value: v, ...extras });
  }
  return out;
}

export function distractorsRotation(
  base: PatternItem,
  answerRot: RotationDeg,
  stepDeg: number,
  count = 3,
): PatternItem[] {
  const candidates = [
    normalizeRot(answerRot + stepDeg),
    normalizeRot(answerRot - stepDeg),
    normalizeRot(answerRot + stepDeg * 2),
    normalizeRot(answerRot + 180),
    normalizeRot(0),
  ];
  const out: PatternItem[] = [];
  const seen = new Set([String(answerRot)]);
  for (const r of candidates) {
    if (out.length >= count) break;
    if (seen.has(String(r))) continue;
    seen.add(String(r));
    out.push({ ...base, rotation: r });
  }
  return out;
}

export function distractorsMixed(
  answer: PatternItem,
  variants: PatternItem[],
  count = 3,
): PatternItem[] {
  const out: PatternItem[] = [];
  const seen = new Set([itemKey(answer)]);
  for (const v of variants) {
    if (out.length >= count) break;
    const k = itemKey(v);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(cloneItem(v));
  }
  return out;
}

export function ensureDistinctDistractors(
  answer: PatternItem,
  distractors: PatternItem[],
  fillers: PatternItem[],
  minCount = 2,
  maxCount = 3,
): PatternItem[] {
  const out: PatternItem[] = [];
  const seen = new Set([itemKey(answer)]);
  for (const d of [...distractors, ...fillers]) {
    if (out.length >= maxCount) break;
    const k = itemKey(d);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(cloneItem(d));
  }
  if (out.length < minCount) {
    throw new Error(`Could not build ${minCount} distinct distractors`);
  }
  return out.slice(0, maxCount);
}

export const COLORS: ColorKey[] = [
  'red',
  'blue',
  'green',
  'yellow',
  'orange',
  'purple',
  'pink',
  'teal',
];

export const SHAPES: ShapeKind[] = [
  'circle',
  'square',
  'triangle',
  'star',
  'heart',
  'arrow',
  'hexagon',
];

export const SIZES: SizeKey[] = ['s', 'm', 'l'];

export function defaultThresholds(difficulty: string): StarThresholds {
  switch (difficulty) {
    case 'beginner':
      return { threeMaxMistakes: 0, twoMaxMistakes: 1, twoMaxHints: 1, targetSec: 45 };
    case 'easy':
      return { threeMaxMistakes: 0, twoMaxMistakes: 1, twoMaxHints: 1, targetSec: 60 };
    case 'medium':
      return { threeMaxMistakes: 0, twoMaxMistakes: 2, twoMaxHints: 1, targetSec: 75 };
    case 'hard':
      return { threeMaxMistakes: 0, twoMaxMistakes: 2, twoMaxHints: 2, targetSec: 90 };
    case 'expert':
      return { threeMaxMistakes: 0, twoMaxMistakes: 2, twoMaxHints: 2, targetSec: 120 };
    default:
      return { threeMaxMistakes: 0, twoMaxMistakes: 1, twoMaxHints: 1, targetSec: 60 };
  }
}

export interface PuzzleDraft {
  category: PatternPuzzle['category'];
  difficulty: PatternPuzzle['difficulty'];
  sequence: (PatternItem | null)[];
  answer: PatternItem;
  distractors: PatternItem[];
  hints: string[];
  explanation: string;
  thresholds?: StarThresholds;
}

export function finalizePuzzle(
  draft: PuzzleDraft,
  index: number,
  id?: string,
): PatternPuzzle {
  return {
    id: id ?? `pm-${index}`,
    index,
    category: draft.category,
    difficulty: draft.difficulty,
    sequence: draft.sequence,
    answer: draft.answer,
    distractors: draft.distractors,
    hints: draft.hints,
    explanation: draft.explanation,
    thresholds: draft.thresholds ?? defaultThresholds(draft.difficulty),
  };
}
