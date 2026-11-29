import { mulberry32 } from '../maze/rng';
import { isUniqueSolution } from './logic';
import type { Case, Character, Clue, DeductionOption, FilterLogic } from './types';

const cache = new Map<string, Case>();

const NAMES = [
  { id: 'musab', emoji: '👦', name: 'مصعب', female: false },
  { id: 'ruqayya', emoji: '👧', name: 'رقية', female: true },
  { id: 'uwais', emoji: '👦', name: 'أُويس', female: false },
  { id: 'khadija', emoji: '👧', name: 'خديجة', female: true },
  { id: 'suhaib', emoji: '👦', name: 'صهيب', female: false },
  { id: 'zaynab', emoji: '🧒', name: 'زينب', female: true },
  { id: 'sufyan', emoji: '👦', name: 'سفيان', female: false },
  { id: 'aisha', emoji: '👧', name: 'عائشة', female: true },
  { id: 'muawiya', emoji: '🧒', name: 'معاويه', female: false },
  { id: 'fatima', emoji: '👧', name: 'فاطمة', female: true },
];

function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function seedFromDate(d: Date): number {
  const key = dateKey(d);
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getDailyDateKey(d = new Date()): string {
  return dateKey(d);
}

function shuffle<T>(rand: () => number, arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

function buildWhodunit(rand: () => number, key: string): Case | null {
  const people = shuffle(rand, NAMES).slice(0, 2);
  const guilty = people[0]!;
  const other = people[1]!;
  const colors = shuffle(rand, ['أحمر', 'أزرق', 'أخضر']);
  const guiltyColor = colors[0]!;

  const candidates = people.map((p, i) => ({
    id: p.id,
    attrs: {
      hands: i === 0 ? 'dirty' : 'clean',
      color: i === 0 ? guiltyColor : colors[1]!,
    },
  }));

  const logic: FilterLogic = {
    kind: 'filter',
    candidates,
    clues: [
      { attr: 'hands', value: 'dirty' },
      { attr: 'color', value: guiltyColor },
    ],
    answerId: guilty.id,
  };

  if (!isUniqueSolution(logic)) return null;

  const stainId = `stain-${guilty.id}`;
  const accuseVerb = other.female ? 'بتتهم' : 'بيتهم';
  const clues: Clue[] = [
    {
      id: 'fact',
      kind: 'text',
      icon: '🍪',
      text: `التهمة: حاجة لونها ${guiltyColor} اختفت. ${other.name} ${accuseVerb} ${guilty.name}.`,
      important: true,
    },
    {
      id: stainId,
      kind: 'object',
      icon: '🟤',
      text: `بقع لون ${guiltyColor} على قميص ${guilty.name}.`,
      important: true,
    },
  ];

  const guiltPronoun = guilty.female ? 'هي اللي عملتها' : 'هو اللي عملها';
  const characters: Character[] = people.map((p, i) => {
    const clueId = `st-${p.id}`;
    const text =
      i === 0
        ? `${p.name}: إيدي نضيفة خالص وما لمستش حاجة!`
        : `${p.name}: ${guilty.name} ${guiltPronoun}!`;
    clues.push({
      id: clueId,
      kind: 'statement',
      icon: p.emoji,
      text,
      important: i === 0,
    });
    return {
      id: p.id,
      emoji: p.emoji,
      name: p.name,
      statementClueId: clueId,
      attrs: candidates[i]!.attrs,
    };
  });

  const options: DeductionOption[] = people.map((p) => ({
    id: p.id,
    emoji: p.emoji,
    label: p.name,
  }));

  const denied = guilty.female ? 'نكرت' : 'نكر';
  const shirt = guilty.female ? 'قميصها' : 'قميصه';
  const speech = guilty.female ? 'كلامها' : 'كلامه';
  const liar = guilty.female ? 'بتقول' : 'بيقول';

  return {
    id: `daily-${key}`,
    index: -1,
    category: 'whodunit',
    difficulty: 'medium',
    title: 'لغز اليوم: مين عملها؟',
    scenario: `التهمة: حاجة لونها ${guiltyColor} اختفت! اسمع المتهمين وطابق كلامهم بالدليل.`,
    sceneTheme: 'kitchen',
    startingClueIds: ['fact'],
    keyClueIds: [`st-${guilty.id}`, stainId],
    clues,
    hotspots: [
      {
        id: 'hs-stain',
        emoji: '👕',
        label: `قميص ${guilty.name}`,
        x: 50,
        y: 50,
        size: 1.5,
        revealsClueId: stainId,
      },
    ],
    characters,
    deduction: {
      prompt: 'مين عملها؟',
      options,
      answerId: guilty.id,
      proofPrompt: `أنهي دليل بيقول إن ${guilty.name} مش ${liar} الحقيقة؟`,
      proofClueIds: [stainId],
    },
    hints: [
      'اسمع المتهمين الاتنين.',
      'شوف القميص.',
      `بقع اللون ${guiltyColor} بتورّي المذنب.`,
    ],
    hintFocus: [guilty.id, 'hs-stain', null],
    explanation: `${guilty.name} ${denied}، بس بقع اللون على ${shirt} مش زي ${speech}.`,
    logic,
    thresholds: {
      threeMaxMistakes: 0,
      twoMaxMistakes: 2,
      twoMaxHints: 1,
      parActions: 5,
      targetSec: 120,
    },
  };
}

/** Deterministic daily mystery for the given date. */
export function getDailyCase(d = new Date()): Case {
  const key = dateKey(d);
  const cached = cache.get(key);
  if (cached) return cached;

  const seed = seedFromDate(d);
  const rand = mulberry32(seed);

  let result: Case | null = null;
  for (let attempt = 0; attempt < 20 && !result; attempt++) {
    result = buildWhodunit(rand, key);
  }

  if (!result) {
    result = buildWhodunit(() => 0.1, key)!;
  }

  cache.set(key, result);
  return result;
}
