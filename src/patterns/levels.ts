import {
  arithmetic,
  defaultThresholds,
  distractorsArithmetic,
  distractorsFromCycle,
  distractorsMixed,
  distractorsRotation,
  ensureDistinctDistractors,
  finalizePuzzle,
  geometric,
  growingStep,
  alternatingSteps,
  repeatUnit,
  rotate,
  combine,
  type PuzzleDraft,
} from './rules';
import type { Category, Difficulty, PatternPuzzle } from './types';

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: 'مبتدئ',
  easy: 'سهل',
  medium: 'متوسط',
  hard: 'صعب',
  expert: 'خبير',
};

export const CATEGORY_LABELS: Record<Category, string> = {
  color: 'ألوان',
  shape: 'أشكال',
  number: 'أرقام',
  sizeDirection: 'حجم واتجاه',
  mixed: 'مختلط',
  logic: 'منطق',
};

function buildDrafts(): PuzzleDraft[] {
  const drafts: PuzzleDraft[] = [];

  // ========== BEGINNER (0–5) ==========
  // 0: Red/Blue AB color
  {
    const unit = [
      { shape: 'circle' as const, color: 'red' as const, size: 'm' as const },
      { shape: 'circle' as const, color: 'blue' as const, size: 'm' as const },
    ];
    const { sequence, answer } = repeatUnit(unit, 5, 4);
    drafts.push({
      category: 'color',
      difficulty: 'beginner',
      sequence,
      answer,
      distractors: ensureDistinctDistractors(
        answer,
        distractorsFromCycle(unit, answer, 3),
        [
          { shape: 'circle', color: 'green', size: 'm' },
          { shape: 'circle', color: 'yellow', size: 'm' },
        ],
      ),
      hints: ['بص إزاي بتتكرر الألوان.'],
      explanation: 'الألوان بتتكرر: أحمر بعدين أزرق بعدين أحمر بعدين أزرق…',
    });
  }

  // 1: Circle/Square AB shape
  {
    const unit = [
      { shape: 'circle' as const, color: 'teal' as const, size: 'm' as const },
      { shape: 'square' as const, color: 'teal' as const, size: 'm' as const },
    ];
    const { sequence, answer } = repeatUnit(unit, 5, 4);
    drafts.push({
      category: 'shape',
      difficulty: 'beginner',
      sequence,
      answer,
      distractors: ensureDistinctDistractors(
        answer,
        distractorsFromCycle(unit, answer, 3),
        [
          { shape: 'triangle', color: 'teal', size: 'm' },
          { shape: 'star', color: 'teal', size: 'm' },
        ],
      ),
      hints: ['بص إزاي بيتبدل الشكل.'],
      explanation: 'الشكل بيتكرر: دائرة بعدين مربع بعدين دائرة بعدين مربع…',
    });
  }

  // 2: Yellow/Purple AB
  {
    const unit = [
      { shape: 'square' as const, color: 'yellow' as const, size: 'm' as const },
      { shape: 'square' as const, color: 'purple' as const, size: 'm' as const },
    ];
    const { sequence, answer } = repeatUnit(unit, 6, 5);
    drafts.push({
      category: 'color',
      difficulty: 'beginner',
      sequence,
      answer,
      distractors: ensureDistinctDistractors(
        answer,
        distractorsFromCycle(unit, answer, 3),
        [
          { shape: 'square', color: 'orange', size: 'm' },
          { shape: 'square', color: 'pink', size: 'm' },
        ],
      ),
      hints: ['الألوان بتتبدل واحدة ورا التانية.'],
      explanation: 'أصفر بعدين بنفسجي بعدين أصفر بعدين بنفسجي…',
    });
  }

  // 3: Triangle/Heart AB
  {
    const unit = [
      { shape: 'triangle' as const, color: 'orange' as const, size: 'm' as const },
      { shape: 'heart' as const, color: 'orange' as const, size: 'm' as const },
    ];
    const { sequence, answer } = repeatUnit(unit, 5, 4);
    drafts.push({
      category: 'shape',
      difficulty: 'beginner',
      sequence,
      answer,
      distractors: ensureDistinctDistractors(
        answer,
        distractorsFromCycle(unit, answer, 3),
        [
          { shape: 'circle', color: 'orange', size: 'm' },
          { shape: 'star', color: 'orange', size: 'm' },
        ],
      ),
      hints: ['أنهي شكل بيجي بعد القلب؟'],
      explanation: 'مثلث بعدين قلب بعدين مثلث بعدين قلب…',
    });
  }

  // 4: Numbers +1: 1,2,3,4,?
  {
    const { sequence, answer } = arithmetic(1, 1, 5, 4);
    drafts.push({
      category: 'number',
      difficulty: 'beginner',
      sequence,
      answer,
      distractors: distractorsArithmetic(5, 1, 3),
      hints: ['كام بنضيف كل مرة؟'],
      explanation: 'بنضيف ١ كل مرة: ١، ٢، ٣، ٤، ٥.',
    });
  }

  // 5: Green/Pink AB longer
  {
    const unit = [
      { shape: 'star' as const, color: 'green' as const, size: 'm' as const },
      { shape: 'star' as const, color: 'pink' as const, size: 'm' as const },
    ];
    const { sequence, answer } = repeatUnit(unit, 6, 5);
    drafts.push({
      category: 'color',
      difficulty: 'beginner',
      sequence,
      answer,
      distractors: ensureDistinctDistractors(
        answer,
        distractorsFromCycle(unit, answer, 3),
        [
          { shape: 'star', color: 'red', size: 'm' },
          { shape: 'star', color: 'blue', size: 'm' },
        ],
      ),
      hints: ['بص إزاي بتتكرر الألوان.'],
      explanation: 'أخضر بعدين وردي بعدين أخضر بعدين وردي…',
    });
  }

  // ========== EASY (6–11) ==========
  // 6: ABC color cycle
  {
    const unit = [
      { shape: 'circle' as const, color: 'red' as const, size: 'm' as const },
      { shape: 'circle' as const, color: 'blue' as const, size: 'm' as const },
      { shape: 'circle' as const, color: 'green' as const, size: 'm' as const },
    ];
    const { sequence, answer } = repeatUnit(unit, 7, 6);
    drafts.push({
      category: 'color',
      difficulty: 'easy',
      sequence,
      answer,
      distractors: ensureDistinctDistractors(
        answer,
        distractorsFromCycle(unit, answer, 3),
        [{ shape: 'circle', color: 'yellow', size: 'm' }],
      ),
      hints: ['تلات ألوان بتتكرر بالترتيب.'],
      explanation: 'أحمر بعدين أزرق بعدين أخضر بعدين نرجع من الأول.',
    });
  }

  // 7: Circle/Square/Triangle ABC
  {
    const unit = [
      { shape: 'circle' as const, color: 'purple' as const, size: 'm' as const },
      { shape: 'square' as const, color: 'purple' as const, size: 'm' as const },
      { shape: 'triangle' as const, color: 'purple' as const, size: 'm' as const },
    ];
    const { sequence, answer } = repeatUnit(unit, 7, 6);
    drafts.push({
      category: 'shape',
      difficulty: 'easy',
      sequence,
      answer,
      distractors: ensureDistinctDistractors(
        answer,
        distractorsFromCycle(unit, answer, 3),
        [{ shape: 'star', color: 'purple', size: 'm' }],
      ),
      hints: ['تلات أشكال بتتكرر.'],
      explanation: 'دائرة بعدين مربع بعدين مثلث بعدين نرجع تاني.',
    });
  }

  // 8: Numbers +2
  {
    const { sequence, answer } = arithmetic(2, 2, 5, 4);
    drafts.push({
      category: 'number',
      difficulty: 'easy',
      sequence,
      answer,
      distractors: distractorsArithmetic(10, 2, 3),
      hints: ['شوف الفرق بين الأرقام.'],
      explanation: 'بنضيف ٢ كل مرة: ٢، ٤، ٦، ٨، ١٠.',
    });
  }

  // 9: Numbers +5
  {
    const { sequence, answer } = arithmetic(5, 5, 5, 4);
    drafts.push({
      category: 'number',
      difficulty: 'easy',
      sequence,
      answer,
      distractors: distractorsArithmetic(25, 5, 3),
      hints: ['كام بنضيف كل مرة؟'],
      explanation: 'بنضيف ٥ كل مرة: ٥، ١٠، ١٥، ٢٠، ٢٥.',
    });
  }

  // 10: Size S/M/L cycle
  {
    const unit = [
      { shape: 'circle' as const, color: 'teal' as const, size: 's' as const },
      { shape: 'circle' as const, color: 'teal' as const, size: 'm' as const },
      { shape: 'circle' as const, color: 'teal' as const, size: 'l' as const },
    ];
    const { sequence, answer } = repeatUnit(unit, 7, 6);
    drafts.push({
      category: 'sizeDirection',
      difficulty: 'easy',
      sequence,
      answer,
      distractors: ensureDistinctDistractors(
        answer,
        distractorsFromCycle(unit, answer, 3),
        [{ shape: 'circle', color: 'blue', size: 'l' }],
      ),
      hints: ['بص إزاي بيتغيّر الحجم.'],
      explanation: 'صغير بعدين متوسط بعدين كبير بعدين نرجع من الصغير.',
    });
  }

  // 11: AAB color pattern
  {
    const unit = [
      { shape: 'hexagon' as const, color: 'orange' as const, size: 'm' as const },
      { shape: 'hexagon' as const, color: 'orange' as const, size: 'm' as const },
      { shape: 'hexagon' as const, color: 'blue' as const, size: 'm' as const },
    ];
    const { sequence, answer } = repeatUnit(unit, 7, 6);
    drafts.push({
      category: 'color',
      difficulty: 'easy',
      sequence,
      answer,
      distractors: ensureDistinctDistractors(
        answer,
        distractorsFromCycle(unit, answer, 3),
        [{ shape: 'hexagon', color: 'red', size: 'm' }],
      ),
      hints: ['لونين نفس بعض وبعدين لون مختلف.'],
      explanation: 'برتقالي، برتقالي، أزرق — بعدين نرجع تاني.',
    });
  }

  // ========== MEDIUM (12–17) ==========
  // 12: Numbers -3
  {
    const { sequence, answer } = arithmetic(20, -3, 5, 4);
    drafts.push({
      category: 'number',
      difficulty: 'medium',
      sequence,
      answer,
      distractors: distractorsArithmetic(8, -3, 3),
      hints: ['الأرقام بتزيد ولا بتنقص؟'],
      explanation: 'بنطرح ٣ كل مرة: ٢٠، ١٧، ١٤، ١١، ٨.',
    });
  }

  // 13: Geometric ×2
  {
    const { sequence, answer } = geometric(1, 2, 5, 4);
    drafts.push({
      category: 'number',
      difficulty: 'medium',
      sequence,
      answer,
      distractors: distractorsArithmetic(16, 2, 3),
      hints: ['كل رقم ضعف اللي قبله.'],
      explanation: 'بنضرب في ٢: ١، ٢، ٤، ٨، ١٦.',
    });
  }

  // 14: Arrow rotate 90°
  {
    const base = { shape: 'arrow' as const, color: 'red' as const, size: 'm' as const, rotation: 0 as const };
    const { sequence, answer } = rotate(base, 90, 5, 4);
    drafts.push({
      category: 'logic',
      difficulty: 'medium',
      sequence,
      answer,
      distractors: distractorsRotation(base, answer.rotation!, 90, 3),
      hints: ['بص إزاي بيتغيّر اتجاه السهم.'],
      explanation: 'السهم بيدور ٩٠ درجة كل خطوة.',
    });
  }

  // 15: Mixed color + shape AB
  {
    const colors = [
      { color: 'red' as const },
      { color: 'blue' as const },
      { color: 'red' as const },
      { color: 'blue' as const },
      { color: 'red' as const },
      { color: 'blue' as const },
    ];
    const shapes = [
      { shape: 'circle' as const, size: 'm' as const },
      { shape: 'square' as const, size: 'm' as const },
      { shape: 'circle' as const, size: 'm' as const },
      { shape: 'square' as const, size: 'm' as const },
      { shape: 'circle' as const, size: 'm' as const },
      { shape: 'square' as const, size: 'm' as const },
    ];
    const { sequence, answer } = combine([colors, shapes], 5);
    drafts.push({
      category: 'mixed',
      difficulty: 'medium',
      sequence,
      answer,
      distractors: distractorsMixed(answer, [
        { shape: 'circle', color: 'blue', size: 'm' },
        { shape: 'square', color: 'red', size: 'm' },
        { shape: 'triangle', color: 'blue', size: 'm' },
        { shape: 'square', color: 'green', size: 'm' },
      ]),
      hints: ['بص اللون والشكل مع بعض.'],
      explanation: 'اللون: أحمر/أزرق، والشكل: دائرة/مربع — بيتكرروا مع بعض.',
    });
  }

  // 16: Size + color together
  {
    const sizes = [
      { size: 's' as const },
      { size: 'm' as const },
      { size: 'l' as const },
      { size: 's' as const },
      { size: 'm' as const },
      { size: 'l' as const },
    ];
    const colors = [
      { color: 'green' as const, shape: 'heart' as const },
      { color: 'green' as const, shape: 'heart' as const },
      { color: 'green' as const, shape: 'heart' as const },
      { color: 'pink' as const, shape: 'heart' as const },
      { color: 'pink' as const, shape: 'heart' as const },
      { color: 'pink' as const, shape: 'heart' as const },
    ];
    const { sequence, answer } = combine([sizes, colors], 5);
    drafts.push({
      category: 'mixed',
      difficulty: 'medium',
      sequence,
      answer,
      distractors: distractorsMixed(answer, [
        { shape: 'heart', color: 'pink', size: 's' },
        { shape: 'heart', color: 'green', size: 'l' },
        { shape: 'heart', color: 'pink', size: 'm' },
        { shape: 'heart', color: 'red', size: 'l' },
      ]),
      hints: ['الحجم بيتكرر، واللون بيتغيّر بعد تلاتة.'],
      explanation: 'الحجم: ص/م/ك، واللون أخضر لتلاتة بعدين وردي لتلاتة.',
    });
  }

  // 17: Alternating direction arrows L/R
  {
    const unit = [
      { shape: 'arrow' as const, color: 'blue' as const, size: 'm' as const, rotation: 0 as const },
      { shape: 'arrow' as const, color: 'blue' as const, size: 'm' as const, rotation: 180 as const },
    ];
    const { sequence, answer } = repeatUnit(unit, 6, 5);
    drafts.push({
      category: 'sizeDirection',
      difficulty: 'medium',
      sequence,
      answer,
      distractors: ensureDistinctDistractors(
        answer,
        distractorsFromCycle(unit, answer, 2),
        [
          { shape: 'arrow', color: 'blue', size: 'm', rotation: 90 },
          { shape: 'arrow', color: 'blue', size: 'm', rotation: 270 },
          { shape: 'arrow', color: 'red', size: 'm', rotation: 180 },
        ],
      ),
      hints: ['بص إزاي بيتغيّر اتجاه السهم.'],
      explanation: 'السهم بيبص لفوق بعدين لتحت واحد ورا التاني.',
    });
  }

  // ========== HARD (18–23) ==========
  // 18: Alternating steps +2,+1
  {
    const { sequence, answer } = alternatingSteps(1, [2, 1], 6, 5);
    drafts.push({
      category: 'number',
      difficulty: 'hard',
      sequence,
      answer,
      distractors: distractorsArithmetic(answer.value!, 1, 3),
      hints: ['الفرق بين الأرقام بيتبدل.'],
      explanation: 'بنضيف ٢ بعدين ١ بعدين ٢ بعدين ١…: ١، ٣، ٤، ٦، ٧، ٩.',
    });
  }

  // 19: Arrow rotate 45°
  {
    const base = {
      shape: 'arrow' as const,
      color: 'orange' as const,
      size: 'm' as const,
      rotation: 0 as const,
    };
    const { sequence, answer } = rotate(base, 45, 5, 4);
    drafts.push({
      category: 'logic',
      difficulty: 'hard',
      sequence,
      answer,
      distractors: distractorsRotation(base, answer.rotation!, 45, 3),
      hints: ['السهم بيدور بخطوات صغيرة.'],
      explanation: 'السهم بيدور ٤٥ درجة كل خطوة.',
    });
  }

  // 20: Mid-sequence missing — color ABC
  {
    const unit = [
      { shape: 'square' as const, color: 'red' as const, size: 'm' as const },
      { shape: 'square' as const, color: 'yellow' as const, size: 'm' as const },
      { shape: 'square' as const, color: 'blue' as const, size: 'm' as const },
    ];
    const { sequence, answer } = repeatUnit(unit, 7, 3);
    drafts.push({
      category: 'color',
      difficulty: 'hard',
      sequence,
      answer,
      distractors: ensureDistinctDistractors(
        answer,
        distractorsFromCycle(unit, answer, 3),
        [{ shape: 'square', color: 'green', size: 'm' }],
      ),
      hints: ['بص الألوان قبل الفراغ وبعده.'],
      explanation: 'أحمر بعدين أصفر بعدين أزرق بتتكرر. الفراغ في النص أصفر.',
    });
  }

  // 21: Three-property mix: color AB + shape ABC + size SML
  {
    const colors = [
      { color: 'purple' as const },
      { color: 'teal' as const },
      { color: 'purple' as const },
      { color: 'teal' as const },
      { color: 'purple' as const },
      { color: 'teal' as const },
    ];
    const shapes = [
      { shape: 'circle' as const },
      { shape: 'square' as const },
      { shape: 'triangle' as const },
      { shape: 'circle' as const },
      { shape: 'square' as const },
      { shape: 'triangle' as const },
    ];
    const sizes = [
      { size: 's' as const },
      { size: 'm' as const },
      { size: 'l' as const },
      { size: 's' as const },
      { size: 'm' as const },
      { size: 'l' as const },
    ];
    const { sequence, answer } = combine([colors, shapes, sizes], 5);
    drafts.push({
      category: 'mixed',
      difficulty: 'hard',
      sequence,
      answer,
      distractors: distractorsMixed(answer, [
        { shape: 'triangle', color: 'purple', size: 'l' },
        { shape: 'triangle', color: 'teal', size: 'm' },
        { shape: 'square', color: 'teal', size: 'l' },
        { shape: 'circle', color: 'teal', size: 'l' },
      ]),
      hints: ['تلات حاجات بتتغيّر مع بعض: اللون والشكل والحجم.'],
      explanation: 'لونين واحد ورا التاني، تلات أشكال، وتلات أحجام — كلهم مع بعض.',
    });
  }

  // 22: Mid missing number +3
  {
    const { sequence, answer } = arithmetic(3, 3, 6, 2);
    drafts.push({
      category: 'number',
      difficulty: 'hard',
      sequence,
      answer,
      distractors: distractorsArithmetic(9, 3, 3),
      hints: ['بص الأرقام قبل الفراغ وبعده.'],
      explanation: 'بنضيف ٣: ٣، ٦، ٩، ١٢، ١٥، ١٨. الفراغ هو ٩.',
    });
  }

  // 23: Size reverse L/M/S
  {
    const unit = [
      { shape: 'star' as const, color: 'yellow' as const, size: 'l' as const },
      { shape: 'star' as const, color: 'yellow' as const, size: 'm' as const },
      { shape: 'star' as const, color: 'yellow' as const, size: 's' as const },
    ];
    const { sequence, answer } = repeatUnit(unit, 7, 6);
    drafts.push({
      category: 'sizeDirection',
      difficulty: 'hard',
      sequence,
      answer,
      distractors: ensureDistinctDistractors(
        answer,
        distractorsFromCycle(unit, answer, 3),
        [{ shape: 'star', color: 'orange', size: 's' }],
      ),
      hints: ['الحجم بيصغر وبعدين يرجع.'],
      explanation: 'كبير بعدين متوسط بعدين صغير بعدين نرجع من الكبير.',
    });
  }

  // ========== EXPERT (24–29) ==========
  // 24: Growing differences 1,2,4,7,11,?
  {
    const { sequence, answer } = growingStep(1, 6, 5);
    drafts.push({
      category: 'number',
      difficulty: 'expert',
      sequence,
      answer,
      distractors: distractorsArithmetic(16, 1, 3),
      hints: ['الفرق بين كل رقمين بيكبر.'],
      explanation: 'بنضيف ١ بعدين ٢ بعدين ٣ بعدين ٤ بعدين ٥: ١، ٢، ٤، ٧، ١١، ١٦.',
    });
  }

  // 25: Rotation + color cycle
  {
    const rotations = [
      { rotation: 0 as const },
      { rotation: 90 as const },
      { rotation: 180 as const },
      { rotation: 270 as const },
      { rotation: 0 as const },
      { rotation: 90 as const },
    ];
    const colors = [
      { color: 'red' as const, shape: 'arrow' as const, size: 'm' as const },
      { color: 'blue' as const, shape: 'arrow' as const, size: 'm' as const },
      { color: 'green' as const, shape: 'arrow' as const, size: 'm' as const },
      { color: 'red' as const, shape: 'arrow' as const, size: 'm' as const },
      { color: 'blue' as const, shape: 'arrow' as const, size: 'm' as const },
      { color: 'green' as const, shape: 'arrow' as const, size: 'm' as const },
    ];
    const { sequence, answer } = combine([rotations, colors], 5);
    drafts.push({
      category: 'mixed',
      difficulty: 'expert',
      sequence,
      answer,
      distractors: distractorsMixed(answer, [
        { shape: 'arrow', color: 'green', size: 'm', rotation: 90 },
        { shape: 'arrow', color: 'blue', size: 'm', rotation: 180 },
        { shape: 'arrow', color: 'green', size: 'm', rotation: 0 },
        { shape: 'arrow', color: 'red', size: 'm', rotation: 90 },
      ]),
      hints: ['اللون والدوران بيتغيّروا مع بعض.'],
      explanation: 'الدوران +٩٠، والألوان أحمر بعدين أزرق بعدين أخضر بتتكرر.',
    });
  }

  // 26: Alternating +3,-1
  {
    const { sequence, answer } = alternatingSteps(5, [3, -1], 6, 5);
    drafts.push({
      category: 'number',
      difficulty: 'expert',
      sequence,
      answer,
      distractors: distractorsArithmetic(answer.value!, 1, 3),
      hints: ['بنضيف رقم وبعدين بنطرح رقم تاني.'],
      explanation: 'بنضيف ٣ بعدين بنطرح ١: ٥، ٨، ٧، ١٠، ٩، ١٢.',
    });
  }

  // 27: Mid missing mixed shape+color ABC
  {
    const colors = [
      { color: 'orange' as const },
      { color: 'purple' as const },
      { color: 'teal' as const },
      { color: 'orange' as const },
      { color: 'purple' as const },
      { color: 'teal' as const },
      { color: 'orange' as const },
    ];
    const shapes = [
      { shape: 'circle' as const, size: 'm' as const },
      { shape: 'star' as const, size: 'm' as const },
      { shape: 'hexagon' as const, size: 'm' as const },
      { shape: 'circle' as const, size: 'm' as const },
      { shape: 'star' as const, size: 'm' as const },
      { shape: 'hexagon' as const, size: 'm' as const },
      { shape: 'circle' as const, size: 'm' as const },
    ];
    const { sequence, answer } = combine([colors, shapes], 3);
    drafts.push({
      category: 'mixed',
      difficulty: 'expert',
      sequence,
      answer,
      distractors: distractorsMixed(answer, [
        { shape: 'star', color: 'teal', size: 'm' },
        { shape: 'hexagon', color: 'orange', size: 'm' },
        { shape: 'circle', color: 'purple', size: 'm' },
        { shape: 'star', color: 'orange', size: 'm' },
      ]),
      hints: ['بص اللي قبل الفراغ واللي بعده.'],
      explanation: 'تلات ألوان وتلات أشكال بتتكرر مع بعض. الفراغ برتقالي+دائرة.',
    });
  }

  // 28: Arrow rotate -90 (counterclockwise)
  {
    const base = {
      shape: 'arrow' as const,
      color: 'purple' as const,
      size: 'm' as const,
      rotation: 0 as const,
    };
    const { sequence, answer } = rotate(base, -90, 5, 4);
    drafts.push({
      category: 'logic',
      difficulty: 'expert',
      sequence,
      answer,
      distractors: distractorsRotation(base, answer.rotation!, -90, 3),
      hints: ['السهم بيدور ناحية فين؟'],
      explanation: 'السهم بيدور ٩٠ درجة عكس عقارب الساعة كل خطوة.',
    });
  }

  // 29: Geometric ×3 with mid missing
  {
    const { sequence, answer } = geometric(1, 3, 5, 2);
    drafts.push({
      category: 'number',
      difficulty: 'expert',
      sequence,
      answer,
      distractors: distractorsArithmetic(9, 3, 3),
      hints: ['كل رقم بيتضرب في ٣.'],
      explanation: 'بنضرب في ٣: ١، ٣، ٩، ٢٧، ٨١. الفراغ هو ٩.',
    });
  }

  // ========== EXTRA MIXED / LOGIC (30–35) ==========
  // 30: Size AB (easy extra)
  {
    const unit = [
      { shape: 'triangle' as const, color: 'green' as const, size: 's' as const },
      { shape: 'triangle' as const, color: 'green' as const, size: 'l' as const },
    ];
    const { sequence, answer } = repeatUnit(unit, 6, 5);
    drafts.push({
      category: 'sizeDirection',
      difficulty: 'easy',
      sequence,
      answer,
      distractors: ensureDistinctDistractors(
        answer,
        distractorsFromCycle(unit, answer, 3),
        [{ shape: 'triangle', color: 'green', size: 'm' }],
      ),
      hints: ['الحجم بيتبدل بين صغير وكبير.'],
      explanation: 'صغير بعدين كبير بعدين صغير بعدين كبير…',
      thresholds: defaultThresholds('easy'),
    });
  }

  // 31: Logic — square rotate 90 with color fixed
  {
    const base = {
      shape: 'square' as const,
      color: 'pink' as const,
      size: 'm' as const,
      rotation: 0 as const,
    };
    // square looks same at 90 — use triangle instead for visible rotation
    const baseT = {
      shape: 'triangle' as const,
      color: 'pink' as const,
      size: 'm' as const,
      rotation: 0 as const,
    };
    const { sequence, answer } = rotate(baseT, 90, 5, 4);
    void base;
    drafts.push({
      category: 'logic',
      difficulty: 'easy',
      sequence,
      answer,
      distractors: distractorsRotation(baseT, answer.rotation!, 90, 3),
      hints: ['المثلث بيدور كل خطوة.'],
      explanation: 'المثلث بيدور ٩٠ درجة كل مرة.',
    });
  }

  // 32: Mixed medium — number shown with shape cycle
  {
    const values = [
      { value: 2 },
      { value: 4 },
      { value: 6 },
      { value: 8 },
      { value: 10 },
    ];
    const shapes = [
      { shape: 'circle' as const, color: 'blue' as const, size: 'm' as const },
      { shape: 'square' as const, color: 'blue' as const, size: 'm' as const },
      { shape: 'circle' as const, color: 'blue' as const, size: 'm' as const },
      { shape: 'square' as const, color: 'blue' as const, size: 'm' as const },
      { shape: 'circle' as const, color: 'blue' as const, size: 'm' as const },
    ];
    const { sequence, answer } = combine([values, shapes], 4);
    drafts.push({
      category: 'mixed',
      difficulty: 'medium',
      sequence,
      answer,
      distractors: distractorsMixed(answer, [
        { value: 10, shape: 'square', color: 'blue', size: 'm' },
        { value: 12, shape: 'circle', color: 'blue', size: 'm' },
        { value: 10, shape: 'triangle', color: 'blue', size: 'm' },
        { value: 8, shape: 'circle', color: 'blue', size: 'm' },
      ]),
      hints: ['الأرقام بتزيد، والأشكال بتتبدل.'],
      explanation: 'الأرقام +٢، والأشكال دائرة/مربع واحد ورا التاني.',
    });
  }

  // 33: Logic hard — heart rotate 45
  {
    const base = {
      shape: 'heart' as const,
      color: 'red' as const,
      size: 'm' as const,
      rotation: 0 as const,
    };
    const { sequence, answer } = rotate(base, 45, 6, 5);
    drafts.push({
      category: 'logic',
      difficulty: 'hard',
      sequence,
      answer,
      distractors: distractorsRotation(base, answer.rotation!, 45, 3),
      hints: ['بص دوران القلب.'],
      explanation: 'القلب بيدور ٤٥ درجة كل خطوة.',
    });
  }

  // 34: Expert mixed — size + rotation + color
  {
    const sizes = [
      { size: 's' as const },
      { size: 'm' as const },
      { size: 'l' as const },
      { size: 's' as const },
      { size: 'm' as const },
      { size: 'l' as const },
    ];
    const rots = [
      { rotation: 0 as const },
      { rotation: 90 as const },
      { rotation: 180 as const },
      { rotation: 270 as const },
      { rotation: 0 as const },
      { rotation: 90 as const },
    ];
    const colors = [
      { color: 'yellow' as const, shape: 'arrow' as const },
      { color: 'orange' as const, shape: 'arrow' as const },
      { color: 'red' as const, shape: 'arrow' as const },
      { color: 'yellow' as const, shape: 'arrow' as const },
      { color: 'orange' as const, shape: 'arrow' as const },
      { color: 'red' as const, shape: 'arrow' as const },
    ];
    const { sequence, answer } = combine([sizes, rots, colors], 5);
    drafts.push({
      category: 'mixed',
      difficulty: 'expert',
      sequence,
      answer,
      distractors: distractorsMixed(answer, [
        { shape: 'arrow', color: 'red', size: 'l', rotation: 90 },
        { shape: 'arrow', color: 'red', size: 'm', rotation: 0 },
        { shape: 'arrow', color: 'orange', size: 'l', rotation: 90 },
        { shape: 'arrow', color: 'yellow', size: 'l', rotation: 90 },
      ]),
      hints: ['تلات قواعد مع بعض: الحجم واللون والدوران.'],
      explanation: 'الحجم ص/م/ك، الدوران +٩٠، والألوان أصفر بعدين برتقالي بعدين أحمر.',
    });
  }

  // 35: Logic expert — growing rotation steps? Use alternating 90/180
  {
    // Manual: 0, 90, 270, 0, 90, ?
    // Better: rotate by growing: 0, +45=45, +90=135, +135=270, +180=90 → complex
    // Use alternatingSteps conceptually on rotation via combine streams
    const rots = [
      { rotation: 0 as const, shape: 'arrow' as const, color: 'teal' as const, size: 'm' as const },
      { rotation: 90 as const, shape: 'arrow' as const, color: 'teal' as const, size: 'm' as const },
      { rotation: 180 as const, shape: 'arrow' as const, color: 'teal' as const, size: 'm' as const },
      { rotation: 270 as const, shape: 'arrow' as const, color: 'teal' as const, size: 'm' as const },
      { rotation: 0 as const, shape: 'arrow' as const, color: 'teal' as const, size: 'm' as const },
      { rotation: 90 as const, shape: 'arrow' as const, color: 'teal' as const, size: 'm' as const },
    ];
    // punch mid
    const full = rots.map((r) => ({ ...r }));
    const missingAt = 4;
    const answer = { ...full[missingAt]! };
    const sequence = full.map((item, i) => (i === missingAt ? null : { ...item }));
    drafts.push({
      category: 'logic',
      difficulty: 'expert',
      sequence,
      answer,
      distractors: distractorsRotation(
        { shape: 'arrow', color: 'teal', size: 'm' },
        answer.rotation!,
        90,
        3,
      ),
      hints: ['كمّل دورة الدوران.'],
      explanation: 'السهم بيدور ٩٠ درجة: ٠، ٩٠، ١٨٠، ٢٧٠، بعدين يرجع لـ ٠.',
    });
  }

  return drafts;
}

const DRAFTS = buildDrafts();

if (DRAFTS.length !== 36) {
  throw new Error(`Expected 36 levels, got ${DRAFTS.length}`);
}

export const PATTERN_LEVELS: PatternPuzzle[] = DRAFTS.map((d, i) => finalizePuzzle(d, i));

export function getPatternLevel(index: number): PatternPuzzle | undefined {
  return PATTERN_LEVELS[index];
}
