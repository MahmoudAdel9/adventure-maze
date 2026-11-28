import { mulberry32, type MulberryRand } from '../maze/rng';
import { validatePuzzle } from './engine';
import {
  arithmetic,
  alternatingSteps,
  combine,
  defaultThresholds,
  distractorsArithmetic,
  distractorsFromCycle,
  distractorsMixed,
  distractorsRotation,
  ensureDistinctDistractors,
  finalizePuzzle,
  geometric,
  growingStep,
  repeatUnit,
  rotate,
} from './rules';
import type {
  Category,
  ColorKey,
  Difficulty,
  PatternItem,
  PatternPuzzle,
  ShapeKind,
} from './types';

const ALL_CATEGORIES: Category[] = [
  'color',
  'shape',
  'number',
  'sizeDirection',
  'mixed',
  'logic',
];

const DIFF_ORDER: Difficulty[] = ['beginner', 'easy', 'medium', 'hard', 'expert'];

function pick<T>(rand: MulberryRand, arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)]!;
}

function pickColor(rand: MulberryRand): ColorKey {
  return pick(rand, ['red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink', 'teal']);
}

function pickShape(rand: MulberryRand): ShapeKind {
  return pick(rand, ['circle', 'square', 'triangle', 'star', 'heart', 'hexagon']);
}

function missingAtEnd(len: number, rand: MulberryRand, allowMid: boolean): number {
  if (allowMid && rand() < 0.35) {
    return 1 + Math.floor(rand() * (len - 2));
  }
  return len - 1;
}

function uniqueColors(rand: MulberryRand, count: number): ColorKey[] {
  const out: ColorKey[] = [];
  let guard = 0;
  while (out.length < count && guard++ < 40) {
    const c = pickColor(rand);
    if (!out.includes(c)) out.push(c);
  }
  while (out.length < count) {
    out.push(['red', 'blue', 'green', 'yellow', 'orange', 'purple'][out.length % 6] as ColorKey);
  }
  return out;
}

function uniqueShapes(rand: MulberryRand, count: number): ShapeKind[] {
  const out: ShapeKind[] = [];
  let guard = 0;
  while (out.length < count && guard++ < 40) {
    const s = pickShape(rand);
    if (!out.includes(s)) out.push(s);
  }
  while (out.length < count) {
    out.push(['circle', 'square', 'triangle', 'star', 'heart', 'hexagon'][out.length % 6] as ShapeKind);
  }
  return out;
}

function genColor(rand: MulberryRand, difficulty: Difficulty): PatternPuzzle {
  const colors = uniqueColors(rand, difficulty === 'beginner' ? 2 : 3);
  const shape = pickShape(rand);
  const unit = colors.map((color) => ({ shape, color, size: 'm' as const }));
  const len = difficulty === 'beginner' ? 5 : difficulty === 'easy' ? 7 : 7;
  const miss = missingAtEnd(len, rand, difficulty === 'hard' || difficulty === 'expert');
  const { sequence, answer } = repeatUnit(unit, len, miss);
  const fillers: PatternItem[] = [];
  for (const c of ['red', 'blue', 'green', 'yellow', 'orange', 'purple'] as ColorKey[]) {
    if (c !== answer.color) fillers.push({ shape, color: c, size: 'm' });
  }
  const distractors = ensureDistinctDistractors(
    answer,
    distractorsFromCycle(unit, answer, 3),
    fillers,
  );
  return finalizePuzzle(
    {
      category: 'color',
      difficulty,
      sequence,
      answer,
      distractors,
      hints: ['انظر كيف تتكرر الألوان.'],
      explanation: 'الألوان تتكرر بالترتيب نفسه.',
      thresholds: defaultThresholds(difficulty),
    },
    -1,
    `gen-color-${Math.floor(rand() * 1e9)}`,
  );
}

function genShape(rand: MulberryRand, difficulty: Difficulty): PatternPuzzle {
  const shapes = uniqueShapes(rand, difficulty === 'beginner' ? 2 : 3);
  const color = pickColor(rand);
  const unit = shapes.map((shape) => ({ shape, color, size: 'm' as const }));
  const len = 5 + (difficulty === 'beginner' ? 0 : 2);
  const miss = missingAtEnd(len, rand, difficulty === 'hard' || difficulty === 'expert');
  const { sequence, answer } = repeatUnit(unit, len, miss);
  const distractors = ensureDistinctDistractors(
    answer,
    distractorsFromCycle(unit, answer, 3),
    [
      { shape: 'star', color, size: 'm' },
      { shape: 'heart', color, size: 'm' },
      { shape: 'hexagon', color, size: 'm' },
    ],
  );
  return finalizePuzzle(
    {
      category: 'shape',
      difficulty,
      sequence,
      answer,
      distractors,
      hints: ['لاحظ كيف يتبدل الشكل.'],
      explanation: 'الأشكال تتكرر بالترتيب نفسه.',
      thresholds: defaultThresholds(difficulty),
    },
    -1,
    `gen-shape-${Math.floor(rand() * 1e9)}`,
  );
}

function genNumber(rand: MulberryRand, difficulty: Difficulty): PatternPuzzle {
  const len = 5 + (difficulty === 'expert' ? 1 : 0);
  const miss = missingAtEnd(len, rand, difficulty === 'hard' || difficulty === 'expert');
  let sequence: (PatternItem | null)[];
  let answer: PatternItem;
  let explanation: string;
  let hint: string;

  if (difficulty === 'beginner' || difficulty === 'easy') {
    const step = difficulty === 'beginner' ? 1 : pick(rand, [2, 3, 5]);
    const start = 1 + Math.floor(rand() * 5);
    ({ sequence, answer } = arithmetic(start, step, len, miss));
    explanation = `نضيف ${step} في كل مرة.`;
    hint = 'جرّب مقارنة الفرق بين الأرقام.';
  } else if (difficulty === 'medium') {
    if (rand() < 0.5) {
      const start = 10 + Math.floor(rand() * 15);
      const step = -pick(rand, [2, 3, 4]);
      ({ sequence, answer } = arithmetic(start, step, len, miss));
      explanation = `نطرح ${-step} في كل مرة.`;
      hint = 'هل الأرقام تزيد أم تنقص؟';
    } else {
      const start = pick(rand, [1, 2, 3]);
      ({ sequence, answer } = geometric(start, 2, len, miss));
      explanation = 'نضرب في ٢ في كل مرة.';
      hint = 'كل رقم ضعف الذي قبله.';
    }
  } else if (difficulty === 'hard') {
    const steps = pick(rand, [
      [2, 1],
      [3, 1],
      [2, -1],
    ]);
    const start = 1 + Math.floor(rand() * 5);
    ({ sequence, answer } = alternatingSteps(start, steps, len, miss));
    explanation = `نضيف ${steps[0]} ثم ${steps[1]} بالتناوب.`;
    hint = 'الفرق بين الأرقام يتبدل.';
  } else {
    if (rand() < 0.5) {
      const start = 1 + Math.floor(rand() * 3);
      ({ sequence, answer } = growingStep(start, len, miss));
      explanation = 'الفرق يكبر بمقدار ١ في كل مرة.';
      hint = 'الفرق بين كل رقمين يكبر.';
    } else {
      ({ sequence, answer } = geometric(1, 3, len, miss));
      explanation = 'نضرب في ٣ في كل مرة.';
      hint = 'كل رقم يُضرب في ٣.';
    }
  }

  return finalizePuzzle(
    {
      category: 'number',
      difficulty,
      sequence,
      answer,
      distractors: distractorsArithmetic(answer.value!, 1, 3),
      hints: [hint],
      explanation,
      thresholds: defaultThresholds(difficulty),
    },
    -1,
    `gen-num-${Math.floor(rand() * 1e9)}`,
  );
}

function genSize(rand: MulberryRand, difficulty: Difficulty): PatternPuzzle {
  const color = pickColor(rand);
  const shape = pickShape(rand);
  const unit =
    difficulty === 'beginner'
      ? [
          { shape, color, size: 's' as const },
          { shape, color, size: 'l' as const },
        ]
      : [
          { shape, color, size: 's' as const },
          { shape, color, size: 'm' as const },
          { shape, color, size: 'l' as const },
        ];
  const len = unit.length === 2 ? 6 : 7;
  const miss = missingAtEnd(len, rand, difficulty === 'hard' || difficulty === 'expert');
  const { sequence, answer } = repeatUnit(unit, len, miss);
  return finalizePuzzle(
    {
      category: 'sizeDirection',
      difficulty,
      sequence,
      answer,
      distractors: ensureDistinctDistractors(
        answer,
        distractorsFromCycle(unit, answer, 3),
        [
          { shape, color, size: 's' },
          { shape, color, size: 'm' },
          { shape, color, size: 'l' },
        ],
      ),
      hints: ['لاحظ كيف يتغيّر الحجم.'],
      explanation: 'الحجم يتكرر بالترتيب نفسه.',
      thresholds: defaultThresholds(difficulty),
    },
    -1,
    `gen-size-${Math.floor(rand() * 1e9)}`,
  );
}

function genLogic(rand: MulberryRand, difficulty: Difficulty): PatternPuzzle {
  const step = difficulty === 'hard' || difficulty === 'expert' ? pick(rand, [45, 90]) : 90;
  const color = pickColor(rand);
  const shape: ShapeKind = pick(rand, ['arrow', 'triangle', 'heart']);
  const base = { shape, color, size: 'm' as const, rotation: 0 as const };
  const len = 5;
  const miss = missingAtEnd(len, rand, difficulty === 'expert');
  const dir = difficulty === 'expert' && rand() < 0.4 ? -step : step;
  const { sequence, answer } = rotate(base, dir, len, miss);
  return finalizePuzzle(
    {
      category: 'logic',
      difficulty,
      sequence,
      answer,
      distractors: distractorsRotation(base, answer.rotation!, dir, 3),
      hints: ['لاحظ كيف يتغيّر الاتجاه.'],
      explanation: `الشكل يدور ${Math.abs(dir)} درجة في كل خطوة.`,
      thresholds: defaultThresholds(difficulty),
    },
    -1,
    `gen-logic-${Math.floor(rand() * 1e9)}`,
  );
}

function genMixed(rand: MulberryRand, difficulty: Difficulty): PatternPuzzle {
  const [c1, c2] = uniqueColors(rand, 2);
  const [s1, s2] = uniqueShapes(rand, 2);

  const colors = [c1, c2, c1, c2, c1, c2].map((color) => ({ color }));
  const shapes = [s1, s2, s1, s2, s1, s2].map((shape) => ({
    shape,
    size: 'm' as const,
  }));
  const miss = missingAtEnd(6, rand, difficulty === 'hard' || difficulty === 'expert');
  const { sequence, answer } = combine([colors, shapes], miss);
  return finalizePuzzle(
    {
      category: 'mixed',
      difficulty,
      sequence,
      answer,
      distractors: distractorsMixed(answer, [
        { shape: s1, color: c2, size: 'm' },
        { shape: s2, color: c1, size: 'm' },
        { shape: s1, color: c1, size: 'm' },
        { shape: pickShape(rand), color: c2, size: 'm' },
      ]),
      hints: ['لاحظ اللون والشكل معاً.'],
      explanation: 'اللون والشكل يتكرران معاً بقاعدتين.',
      thresholds: defaultThresholds(difficulty),
    },
    -1,
    `gen-mixed-${Math.floor(rand() * 1e9)}`,
  );
}

const GENERATORS: Record<Category, (rand: MulberryRand, d: Difficulty) => PatternPuzzle> = {
  color: genColor,
  shape: genShape,
  number: genNumber,
  sizeDirection: genSize,
  mixed: genMixed,
  logic: genLogic,
};

const CATEGORIES_BY_DIFF: Record<Difficulty, Category[]> = {
  beginner: ['color', 'shape', 'number', 'sizeDirection'],
  easy: ['color', 'shape', 'number', 'sizeDirection', 'logic'],
  medium: ['color', 'number', 'sizeDirection', 'mixed', 'logic'],
  hard: ['number', 'color', 'sizeDirection', 'mixed', 'logic'],
  expert: ['number', 'mixed', 'logic'],
};

export function generatePuzzle(
  rand: MulberryRand,
  difficulty: Difficulty,
  category?: Category,
): PatternPuzzle {
  const pool = CATEGORIES_BY_DIFF[difficulty];
  const cat =
    category && pool.includes(category) ? category : pick(rand, pool.length ? pool : ALL_CATEGORIES);
  const puzzle = GENERATORS[cat](rand, difficulty);
  const errors = validatePuzzle(puzzle);
  if (errors.length) {
    // Fallback to a simple color pattern
    return genColor(rand, 'beginner');
  }
  return puzzle;
}

export function generatePuzzleFromSeed(
  seed: number,
  difficulty: Difficulty,
  category?: Category,
): PatternPuzzle {
  return generatePuzzle(mulberry32(seed), difficulty, category);
}

/** Build a challenge queue of N puzzles with rising difficulty. */
export function buildChallengeQueue(
  seed: number,
  mode: 'timed' | 'perfect' | 'nohint' | 'mixed',
  count: number,
): PatternPuzzle[] {
  const rand = mulberry32(seed);
  const queue: PatternPuzzle[] = [];

  for (let i = 0; i < count; i++) {
    const diffIdx = Math.min(
      DIFF_ORDER.length - 1,
      Math.floor((i / Math.max(1, count - 1)) * (DIFF_ORDER.length - 1)),
    );
    const difficulty = DIFF_ORDER[diffIdx]!;
    let category: Category | undefined;
    if (mode === 'mixed') {
      category = ALL_CATEGORIES[i % ALL_CATEGORIES.length];
    }
    const p = generatePuzzle(rand, difficulty, category);
    queue.push({ ...p, id: `ch-${mode}-${i}`, index: -1 });
  }
  return queue;
}

export { ALL_CATEGORIES, DIFF_ORDER };
