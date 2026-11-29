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
  missing: 'من أخذه؟',
  whodunit: 'من فعلها؟',
  spotDiff: 'أوجد الدليل',
  followClues: 'ابنِ القضية',
  evidence: 'حلّل الأدلة',
  truth: 'من يقول الصدق؟',
  hidden: 'اعثر على الدليل',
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
  missing: 'اقرأ التهمة، اسمع المتهمين، ثم طابق كلامهم بالأدلة.',
  whodunit: 'اسمع الأقوال، افحص الدليل، واختر من يناقضه كلامه.',
  spotDiff: 'اقرأ التهمة، اسمع المتهمين، ثم طابق كلامهم بالأدلة.',
  followClues: 'اقرأ التهمة، اسمع المتهمين، ثم طابق كلامهم بالأدلة.',
  evidence: 'الدليل المادي يحسم من صادق ومن كاذب.',
  truth: 'واحد كلامه يطابق الدليل — الباقي لا.',
  hidden: 'اقرأ التهمة، اسمع المتهمين، ثم طابق كلامهم بالأدلة.',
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
      { id: 'f-fact', kind: 'text', icon: '📜', text: 'التهمة: شيء حدث.', important: true },
      { id: 'f-st', kind: 'statement', icon: '👦', text: 'مصعب: لم أفعل!', important: true },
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
      prompt: 'من فعلها؟',
      options: [
        { id: 'musab', emoji: '👦', label: 'مصعب' },
        { id: 'other', emoji: '👧', label: 'رقية' },
      ],
      answerId: 'musab',
      proofPrompt: 'أي دليل يثبت ذلك؟',
      proofClueIds: ['f-proof'],
    },
    hints: ['اسأل مصعب.', 'افحص الدليل.', 'الأثر يفضحه.'],
    hintFocus: ['musab', 'hs-f', null],
    explanation: 'كلام مصعب يناقض الدليل.',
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
    scenario: 'التهمة: اختفت كعكة ماما من الطاولة. مصعب يقول إن رقية أخذتها، ورقية تقول إن مصعب أكلها.',
    sceneTheme: 'kitchen',
    startingClueIds: ['fact'],
    keyClueIds: ['st-musab', 'crumbs'],
    clues: [
      { id: 'fact', kind: 'text', icon: '🍪', text: 'التهمة: أحدهم أخذ الكعكة.', important: true },
      { id: 'st-musab', kind: 'statement', icon: '👦', text: 'مصعب: يدي نظيفة ولم ألمس الكعكة!', important: true },
      { id: 'st-ruq', kind: 'statement', icon: '👧', text: 'رقية: كنت في الحديقة ألعب.' },
      { id: 'crumbs', kind: 'object', icon: '🟤', text: 'فتات كعكة على كمّ مصعب.', important: true },
    ],
    hotspots: [
      { id: 'hs-sleeve', emoji: '👕', label: 'قميص مصعب', x: 50, y: 50, size: 1.5, revealsClueId: 'crumbs' },
    ],
    characters: [
      { id: 'musab', emoji: '👦', name: 'مصعب', statementClueId: 'st-musab', attrs: {} },
      { id: 'ruq', emoji: '👧', name: 'رقية', statementClueId: 'st-ruq', attrs: {} },
    ],
    deduction: {
      prompt: 'من أخذ الكعكة؟',
      options: [
        { id: 'musab', emoji: '👦', label: 'مصعب' },
        { id: 'ruq', emoji: '👧', label: 'رقية' },
      ],
      answerId: 'musab',
      proofPrompt: 'أي دليل يناقض كلام مصعب؟',
      proofClueIds: ['crumbs'],
    },
    hints: ['اسمع مصعب ورقية.', 'افحص قميص مصعب.', 'الفتات يناقض كلامه.'],
    hintFocus: ['musab', 'hs-sleeve', null],
    explanation: 'مصعب يقول إن يديه نظيفتان، لكن الفتات على كمّه يثبت أنه أخذ الكعكة.',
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
    title: 'من أكل البسكويت؟',
    scenario: 'التهمة: اختفى بسكويت الشوكولاتة. مصعب ينكر، وأُويس يقول إنه لم يقترب.',
    sceneTheme: 'kitchen',
    startingClueIds: ['fact'],
    keyClueIds: ['st-musab', 'stains'],
    clues: [
      { id: 'fact', kind: 'text', icon: '🍪', text: 'التهمة: أحدهم أكل بسكويت الشوكولاتة.', important: true },
      { id: 'st-musab', kind: 'statement', icon: '👦', text: 'مصعب: يدي نظيفة تماماً!', important: true },
      { id: 'st-uwais', kind: 'statement', icon: '👦', text: 'أُويس: أحب الفواكه فقط ولم آكل بسكويتاً.' },
      { id: 'stains', kind: 'object', icon: '🟤', text: 'بقع شوكولاتة على كمّ مصعب.', important: true },
    ],
    hotspots: [
      { id: 'hs-sleeve', emoji: '👕', label: 'قميص مصعب', x: 55, y: 45, size: 1.5, revealsClueId: 'stains' },
    ],
    characters: [
      { id: 'musab', emoji: '👦', name: 'مصعب', statementClueId: 'st-musab', attrs: {} },
      { id: 'uwais', emoji: '👦', name: 'أُويس', statementClueId: 'st-uwais', attrs: {} },
    ],
    deduction: {
      prompt: 'من أكل البسكويت؟',
      options: [
        { id: 'musab', emoji: '👦', label: 'مصعب' },
        { id: 'uwais', emoji: '👦', label: 'أُويس' },
      ],
      answerId: 'musab',
      proofPrompt: 'أي دليل يناقض كلام مصعب؟',
      proofClueIds: ['stains'],
    },
    hints: ['من ينكر بشدة؟', 'انظر إلى قميص مصعب.', 'بقع الشوكولاتة تفضحه.'],
    hintFocus: ['musab', 'hs-sleeve', null],
    explanation: 'مصعب ينكر، لكن بقع الشوكولاتة على قميصه تناقض كلامه.',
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
    title: 'أين اللعبة؟',
    scenario: 'التهمة: أخفى أحدهم دمية الأرنب. خديجة تقول تحت السرير، ومعاويه يقول في الصندوق.',
    sceneTheme: 'bedroom',
    startingClueIds: ['fact'],
    keyClueIds: ['st-muawiya', 'box'],
    clues: [
      { id: 'fact', kind: 'text', icon: '🐰', text: 'التهمة: أحدهم أخفى الدمية.', important: true },
      { id: 'st-khadija', kind: 'statement', icon: '👧', text: 'خديجة: الدمية تحت السرير.' },
      { id: 'st-muawiya', kind: 'statement', icon: '👦', text: 'معاويه: الدمية في الصندوق.', important: true },
      { id: 'box', kind: 'object', icon: '📦', text: 'الصندوق مفتوح وفيه الدمية!', important: true },
      { id: 'bed', kind: 'visual', icon: '🛏️', text: 'تحت السرير فارغ.', important: true },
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
      prompt: 'من يقول الحقيقة؟',
      options: [
        { id: 'khadija', emoji: '👧', label: 'خديجة' },
        { id: 'muawiya', emoji: '👦', label: 'معاويه' },
      ],
      answerId: 'muawiya',
      proofPrompt: 'أي دليل يطابق كلام معاويه؟',
      proofClueIds: ['box'],
    },
    hints: ['اسمع الاثنين.', 'افتح الصندوق.', 'كلام معاويه يطابق ما رأيت.'],
    hintFocus: ['muawiya', 'hs-box', null],
    explanation: 'الدمية في الصندوق كما قال معاويه، وكلام خديجة لا يطابق الدليل.',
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
    scenario: 'التهمة: اختفت كرة القطة الصفراء. عائشة تتهم أُويس، وأُويس يتهم عائشة.',
    sceneTheme: 'living',
    startingClueIds: ['fact'],
    keyClueIds: ['st-aisha', 'sofa'],
    clues: [
      { id: 'fact', kind: 'text', icon: '🎾', text: 'التهمة: أحدهم أخفى كرة القطة.', important: true },
      { id: 'st-uwais', kind: 'statement', icon: '👦', text: 'أُويس: لم ألمس الكرة اليوم.' },
      { id: 'st-aisha', kind: 'statement', icon: '👧', text: 'عائشة: يدي نظيفة ولم ألعب!', important: true },
      { id: 'sofa', kind: 'object', icon: '🛋️', text: 'تحت الأريكة: الكرة وشال عائشة!', important: true },
    ],
    hotspots: [
      { id: 'hs-sofa', emoji: '🛋️', label: 'تحت الأريكة', x: 55, y: 55, size: 2, revealsClueId: 'sofa' },
    ],
    characters: [
      { id: 'uwais', emoji: '👦', name: 'أُويس', statementClueId: 'st-uwais', attrs: {} },
      { id: 'aisha', emoji: '👧', name: 'عائشة', statementClueId: 'st-aisha', attrs: {} },
    ],
    deduction: {
      prompt: 'من أخفى الكرة؟',
      options: [
        { id: 'uwais', emoji: '👦', label: 'أُويس' },
        { id: 'aisha', emoji: '👧', label: 'عائشة' },
      ],
      answerId: 'aisha',
      proofPrompt: 'أي دليل يناقض كلام عائشة؟',
      proofClueIds: ['sofa'],
    },
    hints: ['اسمع عائشة وأُويس.', 'انظر تحت الأريكة.', 'الشال بجانب الكرة يحسم الأمر.'],
    hintFocus: ['aisha', 'hs-sofa', null],
    explanation: 'عائشة تنكر، لكن شالها تحت الأريكة بجانب الكرة يناقض كلامها.',
    thresholds: thr(0, 2, 1, 5, 100),
  },

  // 7 evidence medium
  {
    id: 'muddy-floor',
    index: 7,
    category: 'evidence',
    difficulty: 'medium',
    title: 'أرضية موحلة',
    scenario: 'التهمة: دخل أحدهم بوحل إلى الصالة. مصعب يقول جاء من الحديقة، وفاطمة تقول كانت ترسم.',
    sceneTheme: 'living',
    startingClueIds: ['fact'],
    keyClueIds: ['st-musab', 'prints'],
    clues: [
      { id: 'fact', kind: 'text', icon: '🥾', text: 'التهمة: أحدهم دخل بالحذاء الموحل.', important: true },
      { id: 'st-musab', kind: 'statement', icon: '👦', text: 'مصعب: كنت ألعب كرة في الحديقة.', important: true },
      { id: 'st-fatima', kind: 'statement', icon: '👧', text: 'فاطمة: كنت أرسم في غرفتي ولم أخرج.' },
      { id: 'prints', kind: 'object', icon: '👣', text: 'أثر قدم صغير موحل — لطفل جاء من الحديقة.', important: true },
      { id: 'paint', kind: 'object', icon: '🎨', text: 'لوحة فاطمة لا تزال رطبة.', important: true },
    ],
    hotspots: [
      { id: 'hs-prints', emoji: '👣', label: 'الآثار', x: 40, y: 70, size: 1.8, revealsClueId: 'prints' },
      { id: 'hs-paint', emoji: '🎨', label: 'اللوحة', x: 75, y: 45, size: 1.6, revealsClueId: 'paint' },
    ],
    characters: [
      { id: 'musab', emoji: '👦', name: 'مصعب', statementClueId: 'st-musab', attrs: {} },
      { id: 'fatima', emoji: '👧', name: 'فاطمة', statementClueId: 'st-fatima', attrs: {} },
    ],
    deduction: {
      prompt: 'من دخل بالوحل؟',
      options: [
        { id: 'musab', emoji: '👦', label: 'مصعب' },
        { id: 'fatima', emoji: '👧', label: 'فاطمة' },
      ],
      answerId: 'musab',
      proofPrompt: 'أي دليل يطابق كلام مصعب؟',
      proofClueIds: ['prints'],
    },
    hints: ['اسمع الاثنين.', 'افحص الآثار.', 'من كان في الحديقة؟'],
    hintFocus: ['musab', 'hs-prints', null],
    explanation: 'مصعب يعترف بالحديقة، والآثار الموحلة الصغيرة تطابق كلامه لا كلام فاطمة.',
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
    title: 'اللوحة المائلة',
    scenario: 'التهمة: لوحة العائلة مالت. رقية تقول كانت تغبّر الرفوف، ومعاويه يقول إنه قصير ولم يقترب.',
    sceneTheme: 'living',
    startingClueIds: ['fact'],
    keyClueIds: ['st-ruq', 'dust'],
    clues: [
      { id: 'fact', kind: 'text', icon: '🖼️', text: 'التهمة: أحدهم حرّك اللوحة حتى مالت.', important: true },
      { id: 'st-muawiya', kind: 'statement', icon: '👦', text: 'معاويه: أنا قصير ولم أقترب من اللوحة.' },
      { id: 'st-ruq', kind: 'statement', icon: '👧', text: 'رقية: كنت أغبر الرفوف على كرسي.', important: true },
      { id: 'dust', kind: 'object', icon: '🧹', text: 'قطعة غبار بجانب اللوحة عليها أثر يد رقية.', important: true },
    ],
    hotspots: [
      { id: 'hs-dust', emoji: '🧹', label: 'قطعة الغبار', x: 50, y: 40, size: 1.5, revealsClueId: 'dust' },
    ],
    characters: [
      { id: 'muawiya', emoji: '👦', name: 'معاويه', statementClueId: 'st-muawiya', attrs: {} },
      { id: 'ruq', emoji: '👧', name: 'رقية', statementClueId: 'st-ruq', attrs: {} },
    ],
    deduction: {
      prompt: 'من حرّك اللوحة؟',
      options: [
        { id: 'muawiya', emoji: '👦', label: 'معاويه' },
        { id: 'ruq', emoji: '👧', label: 'رقية' },
      ],
      answerId: 'ruq',
      proofPrompt: 'أي دليل يطابق كلام رقية؟',
      proofClueIds: ['dust'],
    },
    hints: ['من كان قرب الرفوف؟', 'افحص قطعة الغبار.', 'أثر اليد يحسم التهمة.'],
    hintFocus: ['ruq', 'hs-dust', null],
    explanation: 'رقية كانت تغبر على كرسي، وقطعة الغبار بأثر يدها تطابق كلامها.',
    thresholds: thr(0, 2, 1, 6, 120),
  },

  // 11 truth medium
  {
    id: 'cake-truth',
    index: 11,
    category: 'truth',
    difficulty: 'medium',
    title: 'كعكة الحفل',
    scenario: 'التهمة محل النزاع: من أحضر الكعكة؟ مصعب يقول أسماء، ورقية تقول أبو أُويس.',
    sceneTheme: 'kitchen',
    startingClueIds: ['fact'],
    keyClueIds: ['st-musab', 'label'],
    clues: [
      { id: 'fact', kind: 'text', icon: '🎂', text: 'التهمة: من أحضر كعكة الحفل حقاً؟', important: true },
      { id: 'st-musab', kind: 'statement', icon: '👦', text: 'مصعب: أسماء أحضرت الكعكة.', important: true },
      { id: 'st-ruq', kind: 'statement', icon: '👧', text: 'رقية: أبو أُويس أحضر الكعكة.' },
      { id: 'label', kind: 'object', icon: '🏷️', text: 'ملصق الصندوق: طلب باسم أسماء.', important: true },
    ],
    hotspots: [
      { id: 'hs-box', emoji: '📦', label: 'صندوق الكعكة', x: 50, y: 50, size: 1.8, revealsClueId: 'label' },
    ],
    characters: [
      { id: 'musab', emoji: '👦', name: 'مصعب', statementClueId: 'st-musab', attrs: {} },
      { id: 'ruq', emoji: '👧', name: 'رقية', statementClueId: 'st-ruq', attrs: {} },
    ],
    deduction: {
      prompt: 'من أحضر الكعكة؟',
      options: [
        { id: 'asma', emoji: '👩', label: 'أسماء' },
        { id: 'abu', emoji: '👨', label: 'أبو أُويس' },
      ],
      answerId: 'asma',
      proofPrompt: 'أي دليل يطابق كلام مصعب؟',
      proofClueIds: ['label'],
    },
    hints: ['اسمع مصعب ورقية.', 'افحص ملصق الصندوق.', 'الاسم على الملصق يحسم الأمر.'],
    hintFocus: ['musab', 'hs-box', null],
    explanation: 'ملصق المخبز باسم أسماء يطابق كلام مصعب لا كلام رقية.',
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
    scenario: 'التهمة: اختفى كأس التفوق. معاويه يُتهم بالسرقة، وعائشة تقول وضعته في الخزانة بعد التصوير.',
    sceneTheme: 'classroom',
    startingClueIds: ['fact'],
    keyClueIds: ['st-aisha', 'glint'],
    clues: [
      { id: 'fact', kind: 'text', icon: '🏆', text: 'التهمة: أحدهم أخذ الكأس من الرف.', important: true },
      { id: 'st-aisha', kind: 'statement', icon: '👩', text: 'عائشة: وضعته في الخزانة بعد التصوير.', important: true },
      { id: 'st-muawiya', kind: 'statement', icon: '👦', text: 'معاويه: رأيته عند باب الملعب.' },
      { id: 'glint', kind: 'object', icon: '✨', text: 'بريق ذهبي من خلف باب الخزانة.', important: true },
    ],
    hotspots: [
      { id: 'hs-cabinet', emoji: '🗄️', label: 'الخزانة', x: 70, y: 45, size: 1.8, revealsClueId: 'glint' },
    ],
    characters: [
      { id: 'aisha', emoji: '👩', name: 'عائشة', statementClueId: 'st-aisha', attrs: {} },
      { id: 'muawiya', emoji: '👦', name: 'معاويه', statementClueId: 'st-muawiya', attrs: {} },
    ],
    deduction: {
      prompt: 'من أخذ الكأس من الرف؟',
      options: [
        { id: 'aisha', emoji: '👩', label: 'عائشة' },
        { id: 'muawiya', emoji: '👦', label: 'معاويه' },
      ],
      answerId: 'aisha',
      proofPrompt: 'أي دليل يطابق كلام عائشة؟',
      proofClueIds: ['glint'],
    },
    hints: ['اسمع عائشة ومعاويه.', 'افحص الخزانة.', 'البريق يؤكد كلام عائشة.'],
    hintFocus: ['aisha', 'hs-cabinet', null],
    explanation: 'عائشة حفظت الكأس في الخزانة، والبريق الذهبي يطابق كلامها — ليست سرقة.',
    thresholds: thr(0, 2, 1, 6, 130),
  },

  // 14 evidence hard
  {
    id: 'library-book',
    index: 14,
    category: 'evidence',
    difficulty: 'hard',
    title: 'كتاب المكتبة',
    scenario: 'التهمة: اختفى كتاب القصص. فاطمة تُتهم، وأُويس ينكر. أسماء تقول إنها رأت فاطمة تأخذه.',
    sceneTheme: 'library',
    startingClueIds: ['fact'],
    keyClueIds: ['st-asma', 'card'],
    clues: [
      { id: 'fact', kind: 'text', icon: '📚', text: 'التهمة: أحدهم أخذ كتاب القصص.', important: true },
      { id: 'st-fatima', kind: 'statement', icon: '👧', text: 'فاطمة: أعدتُ كتاباً أحمر فقط.' },
      { id: 'st-asma', kind: 'statement', icon: '👩', text: 'أسماء: فاطمة أخذت كتاب القصص.', important: true },
      { id: 'card', kind: 'object', icon: '💳', text: 'بطاقة إعارة باسم فاطمة بجانب الرف.', important: true },
    ],
    hotspots: [
      { id: 'hs-card', emoji: '💳', label: 'بطاقة الإعارة', x: 40, y: 50, size: 1.4, revealsClueId: 'card' },
    ],
    characters: [
      { id: 'fatima', emoji: '👧', name: 'فاطمة', statementClueId: 'st-fatima', attrs: {} },
      { id: 'asma', emoji: '👩', name: 'أسماء', statementClueId: 'st-asma', attrs: {} },
    ],
    deduction: {
      prompt: 'من أخذ الكتاب؟',
      options: [
        { id: 'fatima', emoji: '👧', label: 'فاطمة' },
        { id: 'asma', emoji: '👩', label: 'أسماء' },
      ],
      answerId: 'fatima',
      proofPrompt: 'أي دليل يطابق كلام أسماء؟',
      proofClueIds: ['card'],
    },
    hints: ['اسمع فاطمة وأسماء.', 'افحص بطاقة الإعارة.', 'الاسم على البطاقة يحسم التهمة.'],
    hintFocus: ['asma', 'hs-card', null],
    explanation: 'بطاقة فاطمة تطابق كلام أسماء، وكلام فاطمة ناقص.',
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
    title: 'المزهرية المكسورة',
    scenario: 'التهمة: انكسر إبريق الورد. صهيب يتهم رقية، ورقية تقول كانت تلعب بالكرة في الصالة.',
    sceneTheme: 'living',
    startingClueIds: ['fact'],
    keyClueIds: ['st-ruq', 'ball'],
    clues: [
      { id: 'fact', kind: 'text', icon: '🏺', text: 'التهمة: أحدهم كسر المزهرية.', important: true },
      { id: 'st-suhaib', kind: 'statement', icon: '👦', text: 'صهيب: كنت أقرأ في غرفتي.' },
      { id: 'st-ruq', kind: 'statement', icon: '👧', text: 'رقية: كنت ألعب بالكرة في الصالة.', important: true },
      { id: 'ball', kind: 'object', icon: '⚽', text: 'الكرة بجانب القطع وعليها اسم رقية.', important: true },
    ],
    hotspots: [
      { id: 'hs-ball', emoji: '⚽', label: 'الكرة', x: 45, y: 60, size: 1.4, revealsClueId: 'ball' },
    ],
    characters: [
      { id: 'suhaib', emoji: '👦', name: 'صهيب', statementClueId: 'st-suhaib', attrs: {} },
      { id: 'ruq', emoji: '👧', name: 'رقية', statementClueId: 'st-ruq', attrs: {} },
    ],
    deduction: {
      prompt: 'من كسر المزهرية؟',
      options: [
        { id: 'suhaib', emoji: '👦', label: 'صهيب' },
        { id: 'ruq', emoji: '👧', label: 'رقية' },
      ],
      answerId: 'ruq',
      proofPrompt: 'أي دليل يطابق كلام رقية؟',
      proofClueIds: ['ball'],
    },
    hints: ['اسمع رقية وصهيب.', 'افحص الكرة.', 'الاسم على الكرة يحسم الأمر.'],
    hintFocus: ['ruq', 'hs-ball', null],
    explanation: 'رقية تعترف باللعب في الصالة، والكرة باسمها بجانب القطع تطابق كلامها.',
    thresholds: thr(0, 2, 1, 6, 140),
  },

  // 17 truth hard — 3 people needed for one-truth logic
  {
    id: 'picnic-truth',
    index: 17,
    category: 'truth',
    difficulty: 'hard',
    title: 'سلّة النزهة',
    scenario: 'التهمة: اختفت تفاحة من السلة. واحد فقط يقول الحقيقة — طابق الأقوال.',
    sceneTheme: 'park',
    startingClueIds: ['rule'],
    keyClueIds: ['st-sufyan', 'peel', 'st-musab', 'st-khadija'],
    clues: [
      { id: 'rule', kind: 'text', icon: '📜', text: 'قاعدة: شخص واحد فقط يقول الحقيقة.', important: true },
      { id: 'st-sufyan', kind: 'statement', icon: '👦', text: 'سفيان: أنا أخذت التفاحة.', important: true },
      { id: 'st-musab', kind: 'statement', icon: '🧒', text: 'مصعب: أنا أخذت التفاحة.' },
      { id: 'st-khadija', kind: 'statement', icon: '👧', text: 'خديجة: مصعب أخذ التفاحة.' },
      { id: 'peel', kind: 'object', icon: '🍏', text: 'قشرة تفاحة بجانب سفيان.', important: true },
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
      prompt: 'من أخذ التفاحة؟',
      options: [
        { id: 'sufyan', emoji: '👦', label: 'سفيان' },
        { id: 'musab', emoji: '🧒', label: 'مصعب' },
        { id: 'khadija', emoji: '👧', label: 'خديجة' },
      ],
      answerId: 'sufyan',
      proofPrompt: 'أي دليل يثبت أن سفيان أخذها؟',
      proofClueIds: ['peel'],
    },
    hints: ['شخص واحد فقط صادق.', 'لو كان مصعب، كم صادقاً يصير؟', 'القشرة بجانب سفيان.'],
    hintFocus: [null, 'musab', 'hs-peel'],
    explanation: 'إذا أخذ سفيان التفاحة فسفيان وحده صادق. لو كان مصعب لصار صادقان.',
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
    scenario: 'التهمة: انسكب محلول أزرق. رقية تقول ساعدت في التجربة، وأُويس يقول كان يكتب فقط.',
    sceneTheme: 'classroom',
    startingClueIds: ['fact'],
    keyClueIds: ['st-ruq', 'apron'],
    clues: [
      { id: 'fact', kind: 'text', icon: '🧪', text: 'التهمة: أحدهم سكب المحلول الأزرق.', important: true },
      { id: 'st-ruq', kind: 'statement', icon: '👧', text: 'رقية: كنت أساعد في تجربة الألوان.', important: true },
      { id: 'st-uwais', kind: 'statement', icon: '👦', text: 'أُويس: كنت أكتب في الدفتر فقط.' },
      { id: 'apron', kind: 'object', icon: '🥼', text: 'مريلة رقية عليها بقعة زرقاء.', important: true },
      { id: 'notebook', kind: 'object', icon: '📓', text: 'دفتر أُويس جاف بلا بقع.', important: true },
    ],
    hotspots: [
      { id: 'hs-apron', emoji: '🥼', label: 'المريلة', x: 45, y: 50, size: 1.5, revealsClueId: 'apron' },
      { id: 'hs-note', emoji: '📓', label: 'الدفتر', x: 25, y: 60, size: 1.3, revealsClueId: 'notebook' },
    ],
    characters: [
      { id: 'ruq', emoji: '👧', name: 'رقية', statementClueId: 'st-ruq', attrs: {} },
      { id: 'uwais', emoji: '👦', name: 'أُويس', statementClueId: 'st-uwais', attrs: {} },
    ],
    deduction: {
      prompt: 'من سكب المحلول؟',
      options: [
        { id: 'ruq', emoji: '👧', label: 'رقية' },
        { id: 'uwais', emoji: '👦', label: 'أُويس' },
      ],
      answerId: 'ruq',
      proofPrompt: 'أي دليل يطابق كلام رقية؟',
      proofClueIds: ['apron'],
    },
    hints: ['اسمع رقية وأُويس.', 'افحص المريلة.', 'البقعة الزرقاء تحسم الأمر.'],
    hintFocus: ['ruq', 'hs-apron', null],
    explanation: 'مريلة رقية المبقعة تطابق أنها أجرت التجربة فانسكب المحلول.',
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
    scenario: 'التهمة: انسكب عصير على طاولة الجوائز. رقية تنكر، وأُويس يقول كان عند الرماية.',
    sceneTheme: 'playground',
    startingClueIds: ['fact'],
    keyClueIds: ['st-ruq', 'stains'],
    clues: [
      { id: 'fact', kind: 'text', icon: '🧃', text: 'التهمة: أحدهم سكب العصير.', important: true },
      { id: 'st-ruq', kind: 'statement', icon: '👧', text: 'رقية: يدي نظيفة ولم أشرب!', important: true },
      { id: 'st-uwais', kind: 'statement', icon: '👦', text: 'أُويس: كنت عند لعبة الرماية.' },
      { id: 'stains', kind: 'object', icon: '🟠', text: 'بقع برتقالية على كمّ رقية.', important: true },
    ],
    hotspots: [
      { id: 'hs-sleeve', emoji: '👕', label: 'قميص رقية', x: 45, y: 50, size: 1.5, revealsClueId: 'stains' },
    ],
    characters: [
      { id: 'ruq', emoji: '👧', name: 'رقية', statementClueId: 'st-ruq', attrs: {} },
      { id: 'uwais', emoji: '👦', name: 'أُويس', statementClueId: 'st-uwais', attrs: {} },
    ],
    deduction: {
      prompt: 'من سكب العصير؟',
      options: [
        { id: 'ruq', emoji: '👧', label: 'رقية' },
        { id: 'uwais', emoji: '👦', label: 'أُويس' },
      ],
      answerId: 'ruq',
      proofPrompt: 'أي دليل يناقض كلام رقية؟',
      proofClueIds: ['stains'],
    },
    hints: ['اسمع رقية وأُويس.', 'افحص القميص.', 'البقع تناقض كلامها.'],
    hintFocus: ['ruq', 'hs-sleeve', null],
    explanation: 'رقية تنكر، لكن بقع العصير على كمّها تناقض كلامها.',
    thresholds: thr(0, 2, 1, 5, 100),
  },
  {
    id: 'marathon-1',
    index: -1,
    category: 'whodunit',
    difficulty: 'easy',
    title: 'العلم الممزّق',
    scenario: 'التهمة: مُزّق علم المهرجان. مصعب ينكر، ورقية تقول رأته عند البوابة.',
    sceneTheme: 'playground',
    startingClueIds: ['fact'],
    keyClueIds: ['st-musab', 'thread'],
    clues: [
      { id: 'fact', kind: 'text', icon: '🚩', text: 'التهمة: أحدهم مزّق العلم.', important: true },
      { id: 'st-musab', kind: 'statement', icon: '👦', text: 'مصعب: لم ألمس العلم!', important: true },
      { id: 'st-ruq', kind: 'statement', icon: '👧', text: 'رقية: رأيت مصعباً يقفز عند البوابة.' },
      { id: 'thread', kind: 'object', icon: '🧵', text: 'خيط من العلم على كمّ مصعب.', important: true },
    ],
    hotspots: [
      { id: 'hs-thread', emoji: '🧵', label: 'الخيط', x: 50, y: 50, size: 1.4, revealsClueId: 'thread' },
    ],
    characters: [
      { id: 'musab', emoji: '👦', name: 'مصعب', statementClueId: 'st-musab', attrs: {} },
      { id: 'ruq', emoji: '👧', name: 'رقية', statementClueId: 'st-ruq', attrs: {} },
    ],
    deduction: {
      prompt: 'من مزّق العلم؟',
      options: [
        { id: 'musab', emoji: '👦', label: 'مصعب' },
        { id: 'ruq', emoji: '👧', label: 'رقية' },
      ],
      answerId: 'musab',
      proofPrompt: 'أي دليل يناقض كلام مصعب؟',
      proofClueIds: ['thread'],
    },
    hints: ['اسمع مصعب.', 'افحص الخيط.', 'الخيط على كمّه يفضحه.'],
    hintFocus: ['musab', 'hs-thread', null],
    explanation: 'مصعب ينكر، لكن خيط العلم على كمّه يناقض كلامه.',
    thresholds: thr(0, 2, 1, 5, 90),
  },
  {
    id: 'marathon-2',
    index: -1,
    category: 'evidence',
    difficulty: 'medium',
    title: 'قبعة المهرّج',
    scenario: 'التهمة: ضاعت قبعة المهرّج. صهيب ينكر، وسفيان يقول رآها على كرسي صهيب.',
    sceneTheme: 'park',
    startingClueIds: ['fact'],
    keyClueIds: ['st-suhaib', 'hat'],
    clues: [
      { id: 'fact', kind: 'text', icon: '🎩', text: 'التهمة: أحدهم أخذ قبعة المهرّج.', important: true },
      { id: 'st-suhaib', kind: 'statement', icon: '👦', text: 'صهيب: الكرسي ليس لي ولم آخذ شيئاً!', important: true },
      { id: 'st-sufyan', kind: 'statement', icon: '👦', text: 'سفيان: رأيت القبعة على كرسي صهيب.' },
      { id: 'hat', kind: 'object', icon: '🎩', text: 'قبعة المهرّج على كرسي باسم صهيب.', important: true },
    ],
    hotspots: [
      { id: 'hs-hat', emoji: '🎩', label: 'الكرسي', x: 60, y: 50, size: 1.5, revealsClueId: 'hat' },
    ],
    characters: [
      { id: 'suhaib', emoji: '👦', name: 'صهيب', statementClueId: 'st-suhaib', attrs: {} },
      { id: 'sufyan', emoji: '👦', name: 'سفيان', statementClueId: 'st-sufyan', attrs: {} },
    ],
    deduction: {
      prompt: 'من أخذ القبعة؟',
      options: [
        { id: 'suhaib', emoji: '👦', label: 'صهيب' },
        { id: 'sufyan', emoji: '👦', label: 'سفيان' },
      ],
      answerId: 'suhaib',
      proofPrompt: 'أي دليل يناقض كلام صهيب؟',
      proofClueIds: ['hat'],
    },
    hints: ['اسمع صهيب وسفيان.', 'افحص الكرسي.', 'الاسم على الكرسي يحسم الأمر.'],
    hintFocus: ['suhaib', 'hs-hat', null],
    explanation: 'القبعة على كرسي صهيب تناقض إنكاره.',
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
