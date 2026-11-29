import type { Case, Category, Difficulty, StarThresholds } from './types';

function thr(
  threeMaxMistakes: number,
  twoMaxMistakes: number,
  twoMaxHints: number,
  parActions: number,
  targetSec?: number,
): StarThresholds {
  return { threeMaxMistakes, twoMaxMistakes, twoMaxHints, parActions, targetSec };
}

/** Categories shown in the hub — accusation riddles only. */
export const RIDDLE_CATEGORIES: Category[] = ['missing', 'whodunit', 'evidence', 'truth'];

export function isRiddleCase(c: Case): boolean {
  return RIDDLE_CATEGORIES.includes(c.category);
}

export const CATEGORY_LABELS: Record<Category, string> = {
  missing: 'مين أخده؟',
  whodunit: 'مين عملها؟',
  spotDiff: 'دوّر على الدليل',
  followClues: 'ابنِ القضية',
  evidence: 'شوف الأدلة',
  truth: 'مين بيقول الصح؟',
  hidden: 'لاقي الدليل',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: 'مبتدئ',
  easy: 'سهل',
  medium: 'متوسط',
  hard: 'صعب',
  expert: 'خبير',
};

export const CATEGORY_EMOJI: Record<Category, string> = {
  missing: '🔍',
  whodunit: '🕵️',
  spotDiff: '👀',
  followClues: '🔗',
  evidence: '🧪',
  truth: '💬',
  hidden: '🔎',
};

export const CATEGORY_TIPS: Record<Category, string> = {
  missing: 'اقرأ التهمة، اسمع المتهمين، وبعدين طابق كلامهم بالأدلة.',
  whodunit: 'اسمع اللي بيقولوه، شوف الدليل، واختار مين كلامه مش صح.',
  spotDiff: 'اقرأ التهمة، اسمع المتهمين، وبعدين طابق كلامهم بالأدلة.',
  followClues: 'اقرأ التهمة، اسمع المتهمين، وبعدين طابق كلامهم بالأدلة.',
  evidence: 'الدليل الحقيقي بيورّيك مين صادق ومين مش صادق.',
  truth: 'واحد بس كلامه زي الدليل — الباقي لا.',
  hidden: 'اقرأ التهمة، اسمع المتهمين، وبعدين طابق كلامهم بالأدلة.',
};

/** Minimal hidden filler so category counts stay valid (not shown in hub). */
function filler(
  id: string,
  index: number,
  category: Category,
  difficulty: Difficulty,
): Case {
  return {
    id,
    index,
    category,
    difficulty,
    title: 'لغز مخفي',
    scenario: 'التهمة: اختبار داخلي.',
    sceneTheme: 'park',
    startingClueIds: ['f-fact'],
    keyClueIds: ['f-proof', 'f-st'],
    clues: [
      { id: 'f-fact', kind: 'text', icon: '📜', text: 'التهمة: حاجة حصلت.', important: true },
      { id: 'f-st', kind: 'statement', icon: '👦', text: 'مصعب: أنا ما عملتش!', important: true },
      { id: 'f-proof', kind: 'object', icon: '🟤', text: 'أثر واضح على مصعب.', important: true },
    ],
    hotspots: [
      {
        id: 'hs-f',
        emoji: '🔍',
        label: 'الدليل',
        x: 50,
        y: 50,
        size: 1.5,
        revealsClueId: 'f-proof',
      },
    ],
    characters: [{ id: 'musab', emoji: '👦', name: 'مصعب', statementClueId: 'f-st', attrs: {} }],
    deduction: {
      prompt: 'مين عملها؟',
      options: [
        { id: 'musab', emoji: '👦', label: 'مصعب' },
        { id: 'other', emoji: '👧', label: 'رقية' },
      ],
      answerId: 'musab',
      proofPrompt: 'أنهي دليل بيورّي كده؟',
      proofClueIds: ['f-proof'],
    },
    hints: ['اسأل مصعب.', 'شوف الدليل.', 'الأثر بيفضحه.'],
    hintFocus: ['musab', 'hs-f', null],
    explanation: 'كلام مصعب مش زي الدليل.',
    thresholds: thr(1, 2, 1, 4, 90),
  };
}

export const DETECTIVE_CASES: Case[] = [
  // 0 missing beginner
  {
    id: 'cookie-kitchen',
    index: 0,
    category: 'missing',
    difficulty: 'beginner',
    title: 'كعكة الاختفاء',
    scenario:
      'التهمة: كعكة ماما اختفت من الترابيزة. مصعب بيقول رقية أخدتها، ورقية بتقول مصعب أكلها.',
    sceneTheme: 'kitchen',
    startingClueIds: ['fact'],
    keyClueIds: ['st-musab', 'crumbs'],
    clues: [
      { id: 'fact', kind: 'text', icon: '🍪', text: 'التهمة: حد أخد الكعكة.', important: true },
      {
        id: 'st-musab',
        kind: 'statement',
        icon: '👦',
        text: 'مصعب: إيدي نضيفة وما لمستش الكعكة!',
        important: true,
      },
      { id: 'st-ruq', kind: 'statement', icon: '👧', text: 'رقية: كنت بلعب في الجنينة.' },
      { id: 'crumbs', kind: 'object', icon: '🟤', text: 'فتات كعكة على كمّ مصعب.', important: true },
    ],
    hotspots: [
      {
        id: 'hs-sleeve',
        emoji: '👕',
        label: 'قميص مصعب',
        x: 50,
        y: 50,
        size: 1.5,
        revealsClueId: 'crumbs',
      },
    ],
    characters: [
      { id: 'musab', emoji: '👦', name: 'مصعب', statementClueId: 'st-musab', attrs: {} },
      { id: 'ruq', emoji: '👧', name: 'رقية', statementClueId: 'st-ruq', attrs: {} },
    ],
    deduction: {
      prompt: 'مين أخد الكعكة؟',
      options: [
        { id: 'musab', emoji: '👦', label: 'مصعب' },
        { id: 'ruq', emoji: '👧', label: 'رقية' },
      ],
      answerId: 'musab',
      proofPrompt: 'أنهي دليل بيقول إن مصعب مش بيقول الحقيقة؟',
      proofClueIds: ['crumbs'],
    },
    hints: ['اسمع مصعب ورقية.', 'شوف قميص مصعب.', 'الفتات مش زي كلامه.'],
    hintFocus: ['musab', 'hs-sleeve', null],
    explanation: 'مصعب بيقول إيديه نضيفة، بس الفتات على كمّه بيورّي إنه أخد الكعكة.',
    thresholds: thr(1, 3, 1, 4, 90),
  },

  // 1 hidden filler
  filler('fill-hidden-1', 1, 'hidden', 'beginner'),

  // 2 whodunit beginner
  {
    id: 'who-cookie',
    index: 2,
    category: 'whodunit',
    difficulty: 'beginner',
    title: 'مين أكل البسكويت؟',
    scenario: 'التهمة: بسكويت الشوكولاتة اختفى. مصعب بينكر، وأُويس بيقول ما قربش.',
    sceneTheme: 'kitchen',
    startingClueIds: ['fact'],
    keyClueIds: ['st-musab', 'stains'],
    clues: [
      {
        id: 'fact',
        kind: 'text',
        icon: '🍪',
        text: 'التهمة: حد أكل بسكويت الشوكولاتة.',
        important: true,
      },
      {
        id: 'st-musab',
        kind: 'statement',
        icon: '👦',
        text: 'مصعب: إيدي نضيفة خالص!',
        important: true,
      },
      {
        id: 'st-uwais',
        kind: 'statement',
        icon: '👦',
        text: 'أُويس: بحب الفاكهة بس وما أكلتش بسكويت.',
      },
      {
        id: 'stains',
        kind: 'object',
        icon: '🟤',
        text: 'بقع شوكولاتة على كمّ مصعب.',
        important: true,
      },
    ],
    hotspots: [
      {
        id: 'hs-sleeve',
        emoji: '👕',
        label: 'قميص مصعب',
        x: 55,
        y: 45,
        size: 1.5,
        revealsClueId: 'stains',
      },
    ],
    characters: [
      { id: 'musab', emoji: '👦', name: 'مصعب', statementClueId: 'st-musab', attrs: {} },
      { id: 'uwais', emoji: '👦', name: 'أُويس', statementClueId: 'st-uwais', attrs: {} },
    ],
    deduction: {
      prompt: 'مين أكل البسكويت؟',
      options: [
        { id: 'musab', emoji: '👦', label: 'مصعب' },
        { id: 'uwais', emoji: '👦', label: 'أُويس' },
      ],
      answerId: 'musab',
      proofPrompt: 'أنهي دليل بيقول إن مصعب مش بيقول الحقيقة؟',
      proofClueIds: ['stains'],
    },
    hints: ['مين بينكر جامد؟', 'شوف قميص مصعب.', 'بقع الشوكولاتة بتفضحه.'],
    hintFocus: ['musab', 'hs-sleeve', null],
    explanation: 'مصعب بينكر، بس بقع الشوكولاتة على قميصه بتقول إنه كذاب.',
    thresholds: thr(0, 2, 1, 5, 100),
  },

  // 3 spotDiff filler
  filler('fill-spot-1', 3, 'spotDiff', 'easy'),

  // 4 truth easy
  {
    id: 'toy-truth',
    index: 4,
    category: 'truth',
    difficulty: 'easy',
    title: 'فين اللعبة؟',
    scenario:
      'التهمة: حد خبّى دمية الأرنب. خديجة بتقول تحت السرير، ومعاويه بيقول في الصندوق.',
    sceneTheme: 'bedroom',
    startingClueIds: ['fact'],
    keyClueIds: ['st-muawiya', 'box'],
    clues: [
      { id: 'fact', kind: 'text', icon: '🐰', text: 'التهمة: حد خبّى الدمية.', important: true },
      { id: 'st-khadija', kind: 'statement', icon: '👧', text: 'خديجة: الدمية تحت السرير.' },
      {
        id: 'st-muawiya',
        kind: 'statement',
        icon: '👦',
        text: 'معاويه: الدمية في الصندوق.',
        important: true,
      },
      { id: 'box', kind: 'object', icon: '📦', text: 'الصندوق مفتوح وفيه الدمية!', important: true },
      { id: 'bed', kind: 'visual', icon: '🛏️', text: 'تحت السرير فاضي.', important: true },
    ],
    hotspots: [
      { id: 'hs-box', emoji: '📦', label: 'الصندوق', x: 70, y: 55, size: 1.8, revealsClueId: 'box' },
      { id: 'hs-bed', emoji: '🛏️', label: 'السرير', x: 35, y: 60, size: 2, revealsClueId: 'bed' },
    ],
    characters: [
      { id: 'khadija', emoji: '👧', name: 'خديجة', statementClueId: 'st-khadija', attrs: {} },
      { id: 'muawiya', emoji: '👦', name: 'معاويه', statementClueId: 'st-muawiya', attrs: {} },
    ],
    deduction: {
      prompt: 'مين بيقول الحقيقة؟',
      options: [
        { id: 'khadija', emoji: '👧', label: 'خديجة' },
        { id: 'muawiya', emoji: '👦', label: 'معاويه' },
      ],
      answerId: 'muawiya',
      proofPrompt: 'أنهي دليل زي كلام معاويه؟',
      proofClueIds: ['box'],
    },
    hints: ['اسمع الاتنين.', 'افتح الصندوق.', 'كلام معاويه زي اللي شفته.'],
    hintFocus: ['muawiya', 'hs-box', null],
    explanation: 'الدمية في الصندوق زي ما معاويه قال، وكلام خديجة مش زي الدليل.',
    thresholds: thr(0, 2, 1, 5, 100),
  },

  // 5 followClues filler
  filler('fill-follow-1', 5, 'followClues', 'easy'),

  // 6 missing easy
  {
    id: 'cat-toy',
    index: 6,
    category: 'missing',
    difficulty: 'easy',
    title: 'كرة القطة',
    scenario: 'التهمة: كرة القطة الصفراء اختفت. عائشة بتتهم أُويس، وأُويس بيتهم عائشة.',
    sceneTheme: 'living',
    startingClueIds: ['fact'],
    keyClueIds: ['st-aisha', 'sofa'],
    clues: [
      {
        id: 'fact',
        kind: 'text',
        icon: '🎾',
        text: 'التهمة: حد خبّى كرة القطة.',
        important: true,
      },
      { id: 'st-uwais', kind: 'statement', icon: '👦', text: 'أُويس: ما لمستش الكرة النهارده.' },
      {
        id: 'st-aisha',
        kind: 'statement',
        icon: '👧',
        text: 'عائشة: إيدي نضيفة وما لعبتش!',
        important: true,
      },
      {
        id: 'sofa',
        kind: 'object',
        icon: '🛋️',
        text: 'تحت الكنبة: الكرة وشال عائشة!',
        important: true,
      },
    ],
    hotspots: [
      {
        id: 'hs-sofa',
        emoji: '🛋️',
        label: 'تحت الكنبة',
        x: 55,
        y: 55,
        size: 2,
        revealsClueId: 'sofa',
      },
    ],
    characters: [
      { id: 'uwais', emoji: '👦', name: 'أُويس', statementClueId: 'st-uwais', attrs: {} },
      { id: 'aisha', emoji: '👧', name: 'عائشة', statementClueId: 'st-aisha', attrs: {} },
    ],
    deduction: {
      prompt: 'مين خبّى الكرة؟',
      options: [
        { id: 'uwais', emoji: '👦', label: 'أُويس' },
        { id: 'aisha', emoji: '👧', label: 'عائشة' },
      ],
      answerId: 'aisha',
      proofPrompt: 'أنهي دليل بيقول إن عائشة مش بتقول الحقيقة؟',
      proofClueIds: ['sofa'],
    },
    hints: ['اسمع عائشة وأُويس.', 'شوف تحت الكنبة.', 'الشال جنب الكرة بيورّي مين.'],
    hintFocus: ['aisha', 'hs-sofa', null],
    explanation: 'عائشة بتنكر، بس شالها تحت الكنبة جنب الكرة بيقول إنها كدبت.',
    thresholds: thr(0, 2, 1, 5, 100),
  },

  // 7 evidence medium
  {
    id: 'muddy-floor',
    index: 7,
    category: 'evidence',
    difficulty: 'medium',
    title: 'أرضية موحلة',
    scenario:
      'التهمة: حد دخل بوحل للصالة. مصعب بيقول جي من الجنينة، وفاطمة بتقول كانت بترسم.',
    sceneTheme: 'living',
    startingClueIds: ['fact'],
    keyClueIds: ['st-musab', 'prints'],
    clues: [
      {
        id: 'fact',
        kind: 'text',
        icon: '🥾',
        text: 'التهمة: حد دخل بالحذاء الموحل.',
        important: true,
      },
      {
        id: 'st-musab',
        kind: 'statement',
        icon: '👦',
        text: 'مصعب: كنت بلعب كورة في الجنينة.',
        important: true,
      },
      {
        id: 'st-fatima',
        kind: 'statement',
        icon: '👧',
        text: 'فاطمة: كنت برسم في أوضتي وما خرجتش.',
      },
      {
        id: 'prints',
        kind: 'object',
        icon: '👣',
        text: 'أثر رجل صغير موحل — لطفل جي من الجنينة.',
        important: true,
      },
      {
        id: 'paint',
        kind: 'object',
        icon: '🎨',
        text: 'لوحة فاطمة لسه طرية.',
        important: true,
      },
    ],
    hotspots: [
      {
        id: 'hs-prints',
        emoji: '👣',
        label: 'الآثار',
        x: 40,
        y: 70,
        size: 1.8,
        revealsClueId: 'prints',
      },
      {
        id: 'hs-paint',
        emoji: '🎨',
        label: 'اللوحة',
        x: 75,
        y: 45,
        size: 1.6,
        revealsClueId: 'paint',
      },
    ],
    characters: [
      { id: 'musab', emoji: '👦', name: 'مصعب', statementClueId: 'st-musab', attrs: {} },
      { id: 'fatima', emoji: '👧', name: 'فاطمة', statementClueId: 'st-fatima', attrs: {} },
    ],
    deduction: {
      prompt: 'مين دخل بالوحل؟',
      options: [
        { id: 'musab', emoji: '👦', label: 'مصعب' },
        { id: 'fatima', emoji: '👧', label: 'فاطمة' },
      ],
      answerId: 'musab',
      proofPrompt: 'أنهي دليل زي كلام مصعب؟',
      proofClueIds: ['prints'],
    },
    hints: ['اسمع الاتنين.', 'شوف الآثار.', 'مين كان في الجنينة؟'],
    hintFocus: ['musab', 'hs-prints', null],
    explanation: 'مصعب بيقول إنه كان في الجنينة، والآثار الموحلة الصغيرة زي كلامه مش زي كلام فاطمة.',
    thresholds: thr(0, 2, 1, 6, 120),
  },

  // 8 hidden filler
  filler('fill-hidden-2', 8, 'hidden', 'medium'),

  // 9 spotDiff filler
  filler('fill-spot-2', 9, 'spotDiff', 'medium'),

  // 10 whodunit medium
  {
    id: 'moved-painting',
    index: 10,
    category: 'whodunit',
    difficulty: 'medium',
    title: 'اللوحة المايلة',
    scenario:
      'التهمة: لوحة العيلة مالت. رقية بتقول كانت بتنضّف الرفوف، ومعاويه بيقول إنه قصير وما قربش.',
    sceneTheme: 'living',
    startingClueIds: ['fact'],
    keyClueIds: ['st-ruq', 'dust'],
    clues: [
      {
        id: 'fact',
        kind: 'text',
        icon: '🖼️',
        text: 'التهمة: حد حرّك اللوحة لحد ما مالت.',
        important: true,
      },
      {
        id: 'st-muawiya',
        kind: 'statement',
        icon: '👦',
        text: 'معاويه: أنا قصير وما قربتش من اللوحة.',
      },
      {
        id: 'st-ruq',
        kind: 'statement',
        icon: '👧',
        text: 'رقية: كنت بنضّف الرفوف على كرسي.',
        important: true,
      },
      {
        id: 'dust',
        kind: 'object',
        icon: '🧹',
        text: 'حبة تراب جنب اللوحة عليها أثر إيد رقية.',
        important: true,
      },
    ],
    hotspots: [
      {
        id: 'hs-dust',
        emoji: '🧹',
        label: 'حبة التراب',
        x: 50,
        y: 40,
        size: 1.5,
        revealsClueId: 'dust',
      },
    ],
    characters: [
      { id: 'muawiya', emoji: '👦', name: 'معاويه', statementClueId: 'st-muawiya', attrs: {} },
      { id: 'ruq', emoji: '👧', name: 'رقية', statementClueId: 'st-ruq', attrs: {} },
    ],
    deduction: {
      prompt: 'مين حرّك اللوحة؟',
      options: [
        { id: 'muawiya', emoji: '👦', label: 'معاويه' },
        { id: 'ruq', emoji: '👧', label: 'رقية' },
      ],
      answerId: 'ruq',
      proofPrompt: 'أنهي دليل زي كلام رقية؟',
      proofClueIds: ['dust'],
    },
    hints: ['مين كان قريب من الرفوف؟', 'شوف حبة التراب.', 'أثر الإيد بيورّي مين.'],
    hintFocus: ['ruq', 'hs-dust', null],
    explanation: 'رقية كانت بتنضّف على كرسي، وحبة التراب بأثر إيدها زي كلامها.',
    thresholds: thr(0, 2, 1, 6, 120),
  },

  // 11 truth medium
  {
    id: 'cake-truth',
    index: 11,
    category: 'truth',
    difficulty: 'medium',
    title: 'كعكة الحفل',
    scenario: 'التهمة: مين جاب الكعكة؟ مصعب بيقول أسماء، ورقية بتقول أبو أُويس.',
    sceneTheme: 'kitchen',
    startingClueIds: ['fact'],
    keyClueIds: ['st-musab', 'label'],
    clues: [
      {
        id: 'fact',
        kind: 'text',
        icon: '🎂',
        text: 'التهمة: مين جاب كعكة الحفل بجد؟',
        important: true,
      },
      {
        id: 'st-musab',
        kind: 'statement',
        icon: '👦',
        text: 'مصعب: أسماء جابت الكعكة.',
        important: true,
      },
      { id: 'st-ruq', kind: 'statement', icon: '👧', text: 'رقية: أبو أُويس جاب الكعكة.' },
      {
        id: 'label',
        kind: 'object',
        icon: '🏷️',
        text: 'ملصق الصندوق: طلب باسم أسماء.',
        important: true,
      },
    ],
    hotspots: [
      {
        id: 'hs-box',
        emoji: '📦',
        label: 'صندوق الكعكة',
        x: 50,
        y: 50,
        size: 1.8,
        revealsClueId: 'label',
      },
    ],
    characters: [
      { id: 'musab', emoji: '👦', name: 'مصعب', statementClueId: 'st-musab', attrs: {} },
      { id: 'ruq', emoji: '👧', name: 'رقية', statementClueId: 'st-ruq', attrs: {} },
    ],
    deduction: {
      prompt: 'مين جاب الكعكة؟',
      options: [
        { id: 'asma', emoji: '👩', label: 'أسماء' },
        { id: 'abu', emoji: '👨', label: 'أبو أُويس' },
      ],
      answerId: 'asma',
      proofPrompt: 'أنهي دليل زي كلام مصعب؟',
      proofClueIds: ['label'],
    },
    hints: ['اسمع مصعب ورقية.', 'شوف ملصق الصندوق.', 'الاسم على الملصق بيورّي مين.'],
    hintFocus: ['musab', 'hs-box', null],
    explanation: 'ملصق المخبز باسم أسماء زي كلام مصعب مش زي كلام رقية.',
    thresholds: thr(0, 2, 1, 5, 110),
  },

  // 12 followClues filler
  filler('fill-follow-2', 12, 'followClues', 'medium'),

  // 13 missing hard
  {
    id: 'school-trophy',
    index: 13,
    category: 'missing',
    difficulty: 'hard',
    title: 'كأس المدرسة',
    scenario:
      'التهمة: كأس التفوق اختفى. معاويه متهم إنه سرقه، وعائشة بتقول حطته في الدولاب بعد التصوير.',
    sceneTheme: 'classroom',
    startingClueIds: ['fact'],
    keyClueIds: ['st-aisha', 'glint'],
    clues: [
      {
        id: 'fact',
        kind: 'text',
        icon: '🏆',
        text: 'التهمة: حد أخد الكأس من الرف.',
        important: true,
      },
      {
        id: 'st-aisha',
        kind: 'statement',
        icon: '👩',
        text: 'عائشة: حطيته في الدولاب بعد التصوير.',
        important: true,
      },
      { id: 'st-muawiya', kind: 'statement', icon: '👦', text: 'معاويه: شفته عند باب الملعب.' },
      {
        id: 'glint',
        kind: 'object',
        icon: '✨',
        text: 'لمعة ذهبية من ورا باب الدولاب.',
        important: true,
      },
    ],
    hotspots: [
      {
        id: 'hs-cabinet',
        emoji: '🗄️',
        label: 'الدولاب',
        x: 70,
        y: 45,
        size: 1.8,
        revealsClueId: 'glint',
      },
    ],
    characters: [
      { id: 'aisha', emoji: '👩', name: 'عائشة', statementClueId: 'st-aisha', attrs: {} },
      { id: 'muawiya', emoji: '👦', name: 'معاويه', statementClueId: 'st-muawiya', attrs: {} },
    ],
    deduction: {
      prompt: 'مين أخد الكأس من الرف؟',
      options: [
        { id: 'aisha', emoji: '👩', label: 'عائشة' },
        { id: 'muawiya', emoji: '👦', label: 'معاويه' },
      ],
      answerId: 'aisha',
      proofPrompt: 'أنهي دليل زي كلام عائشة؟',
      proofClueIds: ['glint'],
    },
    hints: ['اسمع عائشة ومعاويه.', 'شوف الدولاب.', 'اللمعة بتأكد كلام عائشة.'],
    hintFocus: ['aisha', 'hs-cabinet', null],
    explanation: 'عائشة حطت الكأس في الدولاب، واللمعة الذهبية زي كلامها — مش سرقة.',
    thresholds: thr(0, 2, 1, 6, 130),
  },

  // 14 evidence hard
  {
    id: 'library-book',
    index: 14,
    category: 'evidence',
    difficulty: 'hard',
    title: 'كتاب المكتبة',
    scenario:
      'التهمة: كتاب القصص اختفى. فاطمة متهمة، وأُويس بينكر. أسماء بتقول شافت فاطمة أخدته.',
    sceneTheme: 'library',
    startingClueIds: ['fact'],
    keyClueIds: ['st-asma', 'card'],
    clues: [
      {
        id: 'fact',
        kind: 'text',
        icon: '📚',
        text: 'التهمة: حد أخد كتاب القصص.',
        important: true,
      },
      { id: 'st-fatima', kind: 'statement', icon: '👧', text: 'فاطمة: رجّعت كتاب أحمر بس.' },
      {
        id: 'st-asma',
        kind: 'statement',
        icon: '👩',
        text: 'أسماء: فاطمة أخدت كتاب القصص.',
        important: true,
      },
      {
        id: 'card',
        kind: 'object',
        icon: '💳',
        text: 'كارت إعارة باسم فاطمة جنب الرف.',
        important: true,
      },
    ],
    hotspots: [
      {
        id: 'hs-card',
        emoji: '💳',
        label: 'كارت الإعارة',
        x: 40,
        y: 50,
        size: 1.4,
        revealsClueId: 'card',
      },
    ],
    characters: [
      { id: 'fatima', emoji: '👧', name: 'فاطمة', statementClueId: 'st-fatima', attrs: {} },
      { id: 'asma', emoji: '👩', name: 'أسماء', statementClueId: 'st-asma', attrs: {} },
    ],
    deduction: {
      prompt: 'مين أخد الكتاب؟',
      options: [
        { id: 'fatima', emoji: '👧', label: 'فاطمة' },
        { id: 'asma', emoji: '👩', label: 'أسماء' },
      ],
      answerId: 'fatima',
      proofPrompt: 'أنهي دليل زي كلام أسماء؟',
      proofClueIds: ['card'],
    },
    hints: ['اسمع فاطمة وأسماء.', 'شوف كارت الإعارة.', 'الاسم على الكارت بيورّي مين.'],
    hintFocus: ['asma', 'hs-card', null],
    explanation: 'كارت فاطمة زي كلام أسماء، وكلام فاطمة ناقص.',
    thresholds: thr(0, 2, 1, 6, 140),
  },

  // 15 spotDiff filler
  filler('fill-spot-3', 15, 'spotDiff', 'hard'),

  // 16 whodunit hard
  {
    id: 'broken-vase',
    index: 16,
    category: 'whodunit',
    difficulty: 'hard',
    title: 'الفازة المكسورة',
    scenario:
      'التهمة: إبريق الورد اتكسر. صهيب بيتهم رقية، ورقية بتقول كانت بتلعب بالكورة في الصالة.',
    sceneTheme: 'living',
    startingClueIds: ['fact'],
    keyClueIds: ['st-ruq', 'ball'],
    clues: [
      {
        id: 'fact',
        kind: 'text',
        icon: '🏺',
        text: 'التهمة: حد كسر الفازة.',
        important: true,
      },
      { id: 'st-suhaib', kind: 'statement', icon: '👦', text: 'صهيب: كنت بقرأ في أوضتي.' },
      {
        id: 'st-ruq',
        kind: 'statement',
        icon: '👧',
        text: 'رقية: كنت بلعب بالكورة في الصالة.',
        important: true,
      },
      {
        id: 'ball',
        kind: 'object',
        icon: '⚽',
        text: 'الكورة جنب القطع وعليها اسم رقية.',
        important: true,
      },
    ],
    hotspots: [
      { id: 'hs-ball', emoji: '⚽', label: 'الكورة', x: 45, y: 60, size: 1.4, revealsClueId: 'ball' },
    ],
    characters: [
      { id: 'suhaib', emoji: '👦', name: 'صهيب', statementClueId: 'st-suhaib', attrs: {} },
      { id: 'ruq', emoji: '👧', name: 'رقية', statementClueId: 'st-ruq', attrs: {} },
    ],
    deduction: {
      prompt: 'مين كسر الفازة؟',
      options: [
        { id: 'suhaib', emoji: '👦', label: 'صهيب' },
        { id: 'ruq', emoji: '👧', label: 'رقية' },
      ],
      answerId: 'ruq',
      proofPrompt: 'أنهي دليل زي كلام رقية؟',
      proofClueIds: ['ball'],
    },
    hints: ['اسمع رقية وصهيب.', 'شوف الكورة.', 'الاسم على الكورة بيورّي مين.'],
    hintFocus: ['ruq', 'hs-ball', null],
    explanation: 'رقية بتقول إنها كانت بتلعب في الصالة، والكورة باسمها جنب القطع زي كلامها.',
    thresholds: thr(0, 2, 1, 6, 140),
  },

  // 17 truth hard — 3 people needed for one-truth logic
  {
    id: 'picnic-truth',
    index: 17,
    category: 'truth',
    difficulty: 'hard',
    title: 'سلّة النزهة',
    scenario: 'التهمة: تفاحة اختفت من السلة. واحد بس بيقول الحقيقة — طابق كلامهم.',
    sceneTheme: 'park',
    startingClueIds: ['rule'],
    keyClueIds: ['st-sufyan', 'peel', 'st-musab', 'st-khadija'],
    clues: [
      {
        id: 'rule',
        kind: 'text',
        icon: '📜',
        text: 'قاعدة: شخص واحد بس بيقول الحقيقة.',
        important: true,
      },
      {
        id: 'st-sufyan',
        kind: 'statement',
        icon: '👦',
        text: 'سفيان: أنا أخدت التفاحة.',
        important: true,
      },
      { id: 'st-musab', kind: 'statement', icon: '🧒', text: 'مصعب: أنا أخدت التفاحة.' },
      { id: 'st-khadija', kind: 'statement', icon: '👧', text: 'خديجة: مصعب أخد التفاحة.' },
      {
        id: 'peel',
        kind: 'object',
        icon: '🍏',
        text: 'قشرة تفاحة جنب سفيان.',
        important: true,
      },
    ],
    hotspots: [
      { id: 'hs-peel', emoji: '🍏', label: 'القشرة', x: 55, y: 60, size: 1.4, revealsClueId: 'peel' },
    ],
    characters: [
      { id: 'sufyan', emoji: '👦', name: 'سفيان', statementClueId: 'st-sufyan', attrs: {} },
      { id: 'musab', emoji: '🧒', name: 'مصعب', statementClueId: 'st-musab', attrs: {} },
      { id: 'khadija', emoji: '👧', name: 'خديجة', statementClueId: 'st-khadija', attrs: {} },
    ],
    deduction: {
      prompt: 'مين أخد التفاحة؟',
      options: [
        { id: 'sufyan', emoji: '👦', label: 'سفيان' },
        { id: 'musab', emoji: '🧒', label: 'مصعب' },
        { id: 'khadija', emoji: '👧', label: 'خديجة' },
      ],
      answerId: 'sufyan',
      proofPrompt: 'أنهي دليل بيورّي إن سفيان أخدها؟',
      proofClueIds: ['peel'],
    },
    hints: ['واحد بس صادق.', 'لو مصعب، هيبقوا كام صادق؟', 'القشرة جنب سفيان.'],
    hintFocus: [null, 'musab', 'hs-peel'],
    explanation: 'لو سفيان أخد التفاحة، سفيان لوحده صادق. لو مصعب، هيبقوا اتنين صادقين.',
    logic: {
      kind: 'truth',
      answers: ['sufyan', 'musab', 'khadija'],
      statements: [
        { speakerId: 'sufyan', claims: 'sufyan' },
        { speakerId: 'musab', claims: 'musab' },
        { speakerId: 'khadija', claims: 'musab' },
      ],
      truthCount: 1,
      answerId: 'sufyan',
    },
    thresholds: thr(0, 2, 1, 7, 160),
  },

  // 18 followClues filler
  filler('fill-follow-3', 18, 'followClues', 'hard'),

  // 19 evidence expert
  {
    id: 'science-lab',
    index: 19,
    category: 'evidence',
    difficulty: 'expert',
    title: 'تجربة العلوم',
    scenario:
      'التهمة: محلول أزرق اتنسكب. رقية بتقول ساعدت في التجربة، وأُويس بيقول كان بيكتب بس.',
    sceneTheme: 'classroom',
    startingClueIds: ['fact'],
    keyClueIds: ['st-ruq', 'apron'],
    clues: [
      {
        id: 'fact',
        kind: 'text',
        icon: '🧪',
        text: 'التهمة: حد سكب المحلول الأزرق.',
        important: true,
      },
      {
        id: 'st-ruq',
        kind: 'statement',
        icon: '👧',
        text: 'رقية: كنت بساعد في تجربة الألوان.',
        important: true,
      },
      { id: 'st-uwais', kind: 'statement', icon: '👦', text: 'أُويس: كنت بكتب في الكشكول بس.' },
      {
        id: 'apron',
        kind: 'object',
        icon: '🥼',
        text: 'مريلة رقية عليها بقعة زرقاء.',
        important: true,
      },
      {
        id: 'notebook',
        kind: 'object',
        icon: '📓',
        text: 'كشكول أُويس ناشف ومفيهوش بقع.',
        important: true,
      },
    ],
    hotspots: [
      {
        id: 'hs-apron',
        emoji: '🥼',
        label: 'المريلة',
        x: 45,
        y: 50,
        size: 1.5,
        revealsClueId: 'apron',
      },
      {
        id: 'hs-note',
        emoji: '📓',
        label: 'الكشكول',
        x: 25,
        y: 60,
        size: 1.3,
        revealsClueId: 'notebook',
      },
    ],
    characters: [
      { id: 'ruq', emoji: '👧', name: 'رقية', statementClueId: 'st-ruq', attrs: {} },
      { id: 'uwais', emoji: '👦', name: 'أُويس', statementClueId: 'st-uwais', attrs: {} },
    ],
    deduction: {
      prompt: 'مين سكب المحلول؟',
      options: [
        { id: 'ruq', emoji: '👧', label: 'رقية' },
        { id: 'uwais', emoji: '👦', label: 'أُويس' },
      ],
      answerId: 'ruq',
      proofPrompt: 'أنهي دليل زي كلام رقية؟',
      proofClueIds: ['apron'],
    },
    hints: ['اسمع رقية وأُويس.', 'شوف المريلة.', 'البقعة الزرقاء بتورّي مين.'],
    hintFocus: ['ruq', 'hs-apron', null],
    explanation: 'مريلة رقية المبقعة بتقول إنها عملت التجربة فالمحلول اتنسكب.',
    thresholds: thr(0, 2, 1, 7, 160),
  },

  // 20 hidden filler
  filler('fill-hidden-3', 20, 'hidden', 'expert'),
];

/** Marathon kept for store API; not shown in simplified menu. */
export const MARATHON_CASES: Case[] = [
  {
    id: 'marathon-3',
    index: -1,
    category: 'whodunit',
    difficulty: 'medium',
    title: 'العصير المسكوب',
    scenario: 'التهمة: عصير اتنسكب على ترابيزة الجوايز. رقية بتنكر، وأُويس بيقول كان عند الرماية.',
    sceneTheme: 'playground',
    startingClueIds: ['fact'],
    keyClueIds: ['st-ruq', 'stains'],
    clues: [
      { id: 'fact', kind: 'text', icon: '🧃', text: 'التهمة: حد سكب العصير.', important: true },
      {
        id: 'st-ruq',
        kind: 'statement',
        icon: '👧',
        text: 'رقية: إيدي نضيفة وما شربتش!',
        important: true,
      },
      { id: 'st-uwais', kind: 'statement', icon: '👦', text: 'أُويس: كنت عند لعبة الرماية.' },
      {
        id: 'stains',
        kind: 'object',
        icon: '🟠',
        text: 'بقع برتقالي على كمّ رقية.',
        important: true,
      },
    ],
    hotspots: [
      {
        id: 'hs-sleeve',
        emoji: '👕',
        label: 'قميص رقية',
        x: 45,
        y: 50,
        size: 1.5,
        revealsClueId: 'stains',
      },
    ],
    characters: [
      { id: 'ruq', emoji: '👧', name: 'رقية', statementClueId: 'st-ruq', attrs: {} },
      { id: 'uwais', emoji: '👦', name: 'أُويس', statementClueId: 'st-uwais', attrs: {} },
    ],
    deduction: {
      prompt: 'مين سكب العصير؟',
      options: [
        { id: 'ruq', emoji: '👧', label: 'رقية' },
        { id: 'uwais', emoji: '👦', label: 'أُويس' },
      ],
      answerId: 'ruq',
      proofPrompt: 'أنهي دليل بيقول إن رقية مش بتقول الحقيقة؟',
      proofClueIds: ['stains'],
    },
    hints: ['اسمع رقية وأُويس.', 'شوف القميص.', 'البقع مش زي كلامها.'],
    hintFocus: ['ruq', 'hs-sleeve', null],
    explanation: 'رقية بتنكر، بس بقع العصير على كمّها بتقول إنها كدبت.',
    thresholds: thr(0, 2, 1, 5, 100),
  },
  {
    id: 'marathon-1',
    index: -1,
    category: 'whodunit',
    difficulty: 'easy',
    title: 'العلم الممزّق',
    scenario: 'التهمة: علم المهرجان اتمزّق. مصعب بينكر، ورقية بتقول شافته عند البوابة.',
    sceneTheme: 'playground',
    startingClueIds: ['fact'],
    keyClueIds: ['st-musab', 'thread'],
    clues: [
      { id: 'fact', kind: 'text', icon: '🚩', text: 'التهمة: حد مزّق العلم.', important: true },
      {
        id: 'st-musab',
        kind: 'statement',
        icon: '👦',
        text: 'مصعب: ما لمستش العلم!',
        important: true,
      },
      { id: 'st-ruq', kind: 'statement', icon: '👧', text: 'رقية: شفت مصعب بيقفز عند البوابة.' },
      {
        id: 'thread',
        kind: 'object',
        icon: '🧵',
        text: 'خيط من العلم على كمّ مصعب.',
        important: true,
      },
    ],
    hotspots: [
      {
        id: 'hs-thread',
        emoji: '🧵',
        label: 'الخيط',
        x: 50,
        y: 50,
        size: 1.4,
        revealsClueId: 'thread',
      },
    ],
    characters: [
      { id: 'musab', emoji: '👦', name: 'مصعب', statementClueId: 'st-musab', attrs: {} },
      { id: 'ruq', emoji: '👧', name: 'رقية', statementClueId: 'st-ruq', attrs: {} },
    ],
    deduction: {
      prompt: 'مين مزّق العلم؟',
      options: [
        { id: 'musab', emoji: '👦', label: 'مصعب' },
        { id: 'ruq', emoji: '👧', label: 'رقية' },
      ],
      answerId: 'musab',
      proofPrompt: 'أنهي دليل بيقول إن مصعب مش بيقول الحقيقة؟',
      proofClueIds: ['thread'],
    },
    hints: ['اسمع مصعب.', 'شوف الخيط.', 'الخيط على كمّه بيفضحه.'],
    hintFocus: ['musab', 'hs-thread', null],
    explanation: 'مصعب بينكر، بس خيط العلم على كمّه بيقول إنه مش بيقول الحقيقة.',
    thresholds: thr(0, 2, 1, 5, 90),
  },
  {
    id: 'marathon-2',
    index: -1,
    category: 'evidence',
    difficulty: 'medium',
    title: 'قبعة المهرّج',
    scenario: 'التهمة: قبعة المهرّج ضاعت. صهيب بينكر، وسفيان بيقول شافها على كرسي صهيب.',
    sceneTheme: 'park',
    startingClueIds: ['fact'],
    keyClueIds: ['st-suhaib', 'hat'],
    clues: [
      {
        id: 'fact',
        kind: 'text',
        icon: '🎩',
        text: 'التهمة: حد أخد قبعة المهرّج.',
        important: true,
      },
      {
        id: 'st-suhaib',
        kind: 'statement',
        icon: '👦',
        text: 'صهيب: الكرسي مش بتاعي وما أخدتش حاجة!',
        important: true,
      },
      { id: 'st-sufyan', kind: 'statement', icon: '👦', text: 'سفيان: شفت القبعة على كرسي صهيب.' },
      {
        id: 'hat',
        kind: 'object',
        icon: '🎩',
        text: 'قبعة المهرّج على كرسي باسم صهيب.',
        important: true,
      },
    ],
    hotspots: [
      { id: 'hs-hat', emoji: '🎩', label: 'الكرسي', x: 60, y: 50, size: 1.5, revealsClueId: 'hat' },
    ],
    characters: [
      { id: 'suhaib', emoji: '👦', name: 'صهيب', statementClueId: 'st-suhaib', attrs: {} },
      { id: 'sufyan', emoji: '👦', name: 'سفيان', statementClueId: 'st-sufyan', attrs: {} },
    ],
    deduction: {
      prompt: 'مين أخد القبعة؟',
      options: [
        { id: 'suhaib', emoji: '👦', label: 'صهيب' },
        { id: 'sufyan', emoji: '👦', label: 'سفيان' },
      ],
      answerId: 'suhaib',
      proofPrompt: 'أنهي دليل بيقول إن صهيب مش بيقول الحقيقة؟',
      proofClueIds: ['hat'],
    },
    hints: ['اسمع صهيب وسفيان.', 'شوف الكرسي.', 'الاسم على الكرسي بيورّي مين.'],
    hintFocus: ['suhaib', 'hs-hat', null],
    explanation: 'القبعة على كرسي صهيب بتقول إنه مش بيقول الحقيقة.',
    thresholds: thr(0, 2, 1, 5, 100),
  },
];

export function getDetectiveCase(index: number): Case | undefined {
  return DETECTIVE_CASES[index];
}

export function getCaseById(id: string): Case | undefined {
  return DETECTIVE_CASES.find((c) => c.id === id);
}

export function getRiddleCases(): Case[] {
  return DETECTIVE_CASES.filter(isRiddleCase);
}

export function riddlePosition(caseIndex: number): number {
  return getRiddleCases().findIndex((c) => c.index === caseIndex);
}

export function nextRiddleUnlockCount(completedCaseIndex: number, currentUnlocked: number): number {
  const pos = riddlePosition(completedCaseIndex);
  if (pos < 0) return currentUnlocked;
  return Math.max(currentUnlocked, Math.min(getRiddleCases().length, pos + 2));
}
