import { UNBLOCK_LEVELS } from './levels';
import type { ChallengeMode, Difficulty } from './types';

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  icon: 'flag' | 'star' | 'sparkles' | 'trophy' | 'target' | 'zap' | 'calendar' | 'crown';
}

export interface ProgressSnapshot {
  completed: Record<string, boolean>;
  stars: Record<string, number>;
  best: Record<string, number>;
  noHintWins: number;
  perfectWins: number;
  challengeWins: Partial<Record<ChallengeMode, number>>;
  dailySolved: number;
  achievements: Record<string, boolean>;
}

export interface LastWinContext {
  levelIndex: number;
  difficulty: Difficulty;
  moves: number;
  minMoves: number;
  stars: number;
  hintsUsed: number;
  mode: ChallengeMode;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-win', title: 'أول فوز', desc: 'أكمل مرحلة', icon: 'flag' },
  { id: 'ten-wins', title: 'عشرة إنجازات', desc: 'أكمل ١٠ مراحل', icon: 'flag' },
  { id: 'all-levels', title: 'بطل اللوحة', desc: 'أكمل كل المراحل', icon: 'crown' },
  {
    id: 'stars-5',
    title: 'خمس نجوم ثلاثية',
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
    id: 'no-hint-5',
    title: 'مفكر مستقل',
    desc: 'أكمل ٥ مراحل بدون تلميحات',
    icon: 'zap',
  },
  {
    id: 'perfect-once',
    title: 'حل مثالي',
    desc: 'أكمل مرحلة بأقل عدد حركات',
    icon: 'target',
  },
  {
    id: 'expert-win',
    title: 'خبير الألغاز',
    desc: 'أكمل مرحلة بمستوى خبير',
    icon: 'trophy',
  },
  {
    id: 'all-challenges',
    title: 'متحدي محترف',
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

export function checkAchievements(
  progress: ProgressSnapshot,
  lastWin?: LastWinContext | null,
): string[] {
  const unlocked: string[] = [];
  const has = (id: string) => !!progress.achievements[id];

  const checks: Record<string, boolean> = {
    'first-win': completedCount(progress) >= 1,
    'ten-wins': completedCount(progress) >= 10,
    'all-levels': completedCount(progress) >= UNBLOCK_LEVELS.length,
    'stars-5': threeStarCount(progress) >= 5,
    'stars-15': threeStarCount(progress) >= 15,
    'no-hint-5': progress.noHintWins >= 5,
    'perfect-once':
      progress.perfectWins >= 1 || (!!lastWin && lastWin.moves <= lastWin.minMoves),
    'expert-win':
      !!lastWin && lastWin.difficulty === 'expert' && lastWin.mode !== 'daily',
    'all-challenges':
      (progress.challengeWins.limited || 0) >= 1 &&
      (progress.challengeWins.perfect || 0) >= 1 &&
      (progress.challengeWins.timed || 0) >= 1 &&
      (progress.challengeWins.daily || 0) >= 1,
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
