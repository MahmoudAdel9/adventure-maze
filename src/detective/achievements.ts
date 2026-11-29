import { DETECTIVE_CASES } from './cases';
import type { Category, ChallengeMode, Difficulty } from './types';

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  emoji: string;
}

export interface ProgressSnapshot {
  completed: Record<string, boolean>;
  stars: Record<string, number>;
  categoriesCompleted: Partial<Record<Category, boolean>>;
  noHintWins: number;
  perfectWins: number;
  allCluesCases: number;
  noHintStreak: number;
  bestNoHintStreak: number;
  challengeWins: Partial<Record<ChallengeMode, number>>;
  dailySolved: number;
  achievements: Record<string, boolean>;
}

export interface LastWinContext {
  levelIndex: number;
  category: Category;
  difficulty: Difficulty;
  mistakes: number;
  hintsUsed: number;
  actions: number;
  stars: number;
  mode: ChallengeMode;
  foundAllClues: boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-case', title: 'أول قضية', desc: 'حلّيت أول قضية', emoji: '🕵️' },
  { id: 'five-cases', title: 'خمس قضايا', desc: 'خلّصت ٥ قضايا', emoji: '🔎' },
  { id: 'all-cases', title: 'المحقق الصغير', desc: 'خلّصت كل القضايا', emoji: '🏆' },
  { id: 'stars-5', title: 'خمس ثلاثيات', desc: '٣ نجوم في ٥ قضايا', emoji: '⭐' },
  { id: 'stars-15', title: 'محترف النجوم', desc: '٣ نجوم في ١٥ قضية', emoji: '✨' },
  { id: 'no-hint-streak-3', title: 'حدس قوي', desc: '٣ قضايا ورا بعض من غير تلميح', emoji: '💡' },
  { id: 'no-hint-10', title: 'ملاحظ حاد', desc: '١٠ قضايا من غير تلميحات', emoji: '🎯' },
  { id: 'all-clues', title: 'جامع الأدلة', desc: 'لقيت كل الأدلة في قضية', emoji: '📋' },
  { id: 'expert-case', title: 'خبير التحقيق', desc: 'خلّصت قضية بمستوى خبير', emoji: '🎓' },
  { id: 'perfect-run', title: 'تحقيق مثالي', desc: 'حلّيت من غير غلط ولا تلميحات', emoji: '💎' },
  { id: 'all-categories', title: 'متعدد المهارات', desc: 'خلّصت قضية من كل فئة', emoji: '🗺️' },
  { id: 'all-challenges', title: 'متحدي المحققين', desc: 'خلّصت كل أنماط التحدي مرة', emoji: '⚡' },
  { id: 'daily-3', title: 'محقق يومي', desc: 'حلّيت ٣ ألغاز يومية', emoji: '📅' },
];

function completedCount(p: ProgressSnapshot): number {
  return Object.values(p.completed).filter(Boolean).length;
}

function threeStarCount(p: ProgressSnapshot): number {
  return Object.values(p.stars).filter((s) => s >= 3).length;
}

function categoriesTouched(completed: Record<string, boolean>): Set<Category> {
  const set = new Set<Category>();
  for (const c of DETECTIVE_CASES) {
    if (completed[String(c.index)]) set.add(c.category);
  }
  return set;
}

function allCategoriesDone(p: ProgressSnapshot): boolean {
  const cats: Category[] = ['missing', 'whodunit', 'evidence', 'truth'];
  const touched = categoriesTouched(p.completed);
  return cats.every((c) => touched.has(c) || !!p.categoriesCompleted[c]);
}

export function checkAchievements(
  progress: ProgressSnapshot,
  lastWin?: LastWinContext | null,
): string[] {
  const unlocked: string[] = [];
  const has = (id: string) => !!progress.achievements[id];

  const checks: Record<string, boolean> = {
    'first-case': completedCount(progress) >= 1 || (!!lastWin && lastWin.mode === 'normal'),
    'five-cases': completedCount(progress) >= 5,
    'all-cases':
      DETECTIVE_CASES.filter((c) =>
        ['missing', 'whodunit', 'evidence', 'truth'].includes(c.category),
      ).every((c) => progress.completed[String(c.index)]),
    'stars-5': threeStarCount(progress) >= 5,
    'stars-15': threeStarCount(progress) >= 15,
    'no-hint-streak-3':
      progress.bestNoHintStreak >= 3 || progress.noHintStreak >= 3,
    'no-hint-10': progress.noHintWins >= 10,
    'all-clues': progress.allCluesCases >= 1 || (!!lastWin && lastWin.foundAllClues),
    'expert-case':
      !!lastWin && lastWin.difficulty === 'expert' && lastWin.mode === 'normal',
    'perfect-run':
      progress.perfectWins >= 1 ||
      (!!lastWin && lastWin.mistakes === 0 && lastWin.hintsUsed === 0),
    'all-categories': allCategoriesDone(progress),
    'all-challenges':
      (progress.challengeWins.timed || 0) >= 1 &&
      (progress.challengeWins.perfect || 0) >= 1 &&
      (progress.challengeWins.limited || 0) >= 1 &&
      (progress.challengeWins.quick || 0) >= 1 &&
      (progress.challengeWins.marathon || 0) >= 1,
    'daily-3': progress.dailySolved >= 3,
  };

  for (const a of ACHIEVEMENTS) {
    if (!has(a.id) && checks[a.id]) unlocked.push(a.id);
  }
  return unlocked;
}

export function achievementById(id: string): AchievementDef | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}

export function computeCategoriesCompleted(
  completed: Record<string, boolean>,
): Partial<Record<Category, boolean>> {
  const byCat: Record<Category, number[]> = {
    missing: [],
    whodunit: [],
    spotDiff: [],
    followClues: [],
    evidence: [],
    truth: [],
    hidden: [],
  };
  for (const c of DETECTIVE_CASES) {
    byCat[c.category].push(c.index);
  }
  const out: Partial<Record<Category, boolean>> = {};
  for (const cat of Object.keys(byCat) as Category[]) {
    const idxs = byCat[cat];
    // Mark category if at least one case completed in it (for "all categories" we need every category touched)
    // Plan: "Completed mystery categories" + achievement "every category completed"
    // patterns marks category when ALL levels in category done. Same here.
    if (idxs.length && idxs.every((i) => completed[String(i)])) {
      out[cat] = true;
    }
  }
  return out;
}
