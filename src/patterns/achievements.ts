import { PATTERN_LEVELS } from './levels';
import type { Category, ChallengeMode, Difficulty } from './types';

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  icon: 'flag' | 'star' | 'sparkles' | 'trophy' | 'target' | 'zap' | 'calendar' | 'crown' | 'shapes';
}

export interface ProgressSnapshot {
  completed: Record<string, boolean>;
  stars: Record<string, number>;
  categoriesCompleted: Partial<Record<Category, boolean>>;
  noHintWins: number;
  firstTryStreak: number;
  bestStreak: number;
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
  stars: number;
  mode: ChallengeMode;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-win', title: 'أول نمط', desc: 'أكمل لغزاً واحداً', icon: 'flag' },
  { id: 'ten-wins', title: 'عشرة أنماط', desc: 'أكمل ١٠ ألغاز', icon: 'flag' },
  { id: 'all-levels', title: 'سيّد الأنماط', desc: 'أكمل كل المراحل', icon: 'crown' },
  {
    id: 'stars-5',
    title: 'خمس ثلاثيات',
    desc: 'احصل على ٣ نجوم في ٥ مراحل',
    icon: 'star',
  },
  {
    id: 'stars-15',
    title: 'خمس عشرة نجمة',
    desc: 'احصل على ٣ نجوم في ١٥ مرحلة',
    icon: 'sparkles',
  },
  {
    id: 'streak-5',
    title: 'سلسلة ذهبية',
    desc: 'حل ٥ ألغاز متتالية من أول محاولة',
    icon: 'zap',
  },
  {
    id: 'no-hint-10',
    title: 'ملاحظ حاد',
    desc: 'أكمل ١٠ ألغاز بدون تلميحات',
    icon: 'target',
  },
  {
    id: 'category-master',
    title: 'خبير فئة',
    desc: 'أكمل كل ألغاز فئة واحدة',
    icon: 'shapes',
  },
  {
    id: 'all-categories',
    title: 'متعدد المهارات',
    desc: 'أتقن كل فئات الأنماط',
    icon: 'trophy',
  },
  {
    id: 'expert-mixed',
    title: 'خبير المختلط',
    desc: 'أكمل لغزاً مختلطاً بمستوى خبير',
    icon: 'trophy',
  },
  {
    id: 'all-challenges',
    title: 'متحدي الأنماط',
    desc: 'أكمل كل أنماط التحدي مرة',
    icon: 'trophy',
  },
  {
    id: 'daily-3',
    title: 'لاعب يومي',
    desc: 'حل ٣ ألغاز يومية',
    icon: 'calendar',
  },
];

function completedCount(p: ProgressSnapshot): number {
  return Object.values(p.completed).filter(Boolean).length;
}

function threeStarCount(p: ProgressSnapshot): number {
  return Object.values(p.stars).filter((s) => s >= 3).length;
}

function categoryMastered(p: ProgressSnapshot): boolean {
  return Object.values(p.categoriesCompleted).some(Boolean);
}

function allCategoriesMastered(p: ProgressSnapshot): boolean {
  const cats: Category[] = ['color', 'shape', 'number', 'sizeDirection', 'mixed', 'logic'];
  return cats.every((c) => !!p.categoriesCompleted[c]);
}

export function checkAchievements(
  progress: ProgressSnapshot,
  lastWin?: LastWinContext | null,
): string[] {
  const unlocked: string[] = [];
  const has = (id: string) => !!progress.achievements[id];

  const checks: Record<string, boolean> = {
    'first-win': completedCount(progress) >= 1 || (!!lastWin && lastWin.mode !== 'daily'),
    'ten-wins': completedCount(progress) >= 10,
    'all-levels': completedCount(progress) >= PATTERN_LEVELS.length,
    'stars-5': threeStarCount(progress) >= 5,
    'stars-15': threeStarCount(progress) >= 15,
    'streak-5': progress.bestStreak >= 5 || progress.firstTryStreak >= 5,
    'no-hint-10': progress.noHintWins >= 10,
    'category-master': categoryMastered(progress),
    'all-categories': allCategoriesMastered(progress),
    'expert-mixed':
      !!lastWin &&
      lastWin.category === 'mixed' &&
      lastWin.difficulty === 'expert' &&
      lastWin.mode !== 'daily',
    'all-challenges':
      (progress.challengeWins.timed || 0) >= 1 &&
      (progress.challengeWins.perfect || 0) >= 1 &&
      (progress.challengeWins.nohint || 0) >= 1 &&
      (progress.challengeWins.mixed || 0) >= 1,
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

/** Recompute which categories are fully completed from level progress. */
export function computeCategoriesCompleted(
  completed: Record<string, boolean>,
): Partial<Record<Category, boolean>> {
  const byCat: Record<Category, number[]> = {
    color: [],
    shape: [],
    number: [],
    sizeDirection: [],
    mixed: [],
    logic: [],
  };
  for (const lvl of PATTERN_LEVELS) {
    byCat[lvl.category].push(lvl.index);
  }
  const out: Partial<Record<Category, boolean>> = {};
  for (const cat of Object.keys(byCat) as Category[]) {
    const idxs = byCat[cat];
    if (idxs.length && idxs.every((i) => completed[String(i)])) {
      out[cat] = true;
    }
  }
  return out;
}
