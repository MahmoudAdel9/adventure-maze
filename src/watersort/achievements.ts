import { WATER_SORT_LEVELS } from './levels';
import type { ChallengeMode, Difficulty } from './types';

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  icon: 'flag' | 'star' | 'sparkles' | 'trophy' | 'target' | 'zap' | 'calendar' | 'crown' | 'droplet';
}

export interface ProgressSnapshot {
  completed: Record<string, boolean>;
  stars: Record<string, number>;
  best: Record<string, number>;
  noHintWins: number;
  noUndoWins: number;
  noExtraWins: number;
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
  undosUsed: number;
  extraUsed: number;
  mode: ChallengeMode;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-win', title: 'أول فوز', desc: 'خلّص مرحلة', icon: 'flag' },
  { id: 'ten-wins', title: 'عشرة فوزات', desc: 'خلّص ١٠ مراحل', icon: 'flag' },
  { id: 'all-levels', title: 'بطل الألوان', desc: 'خلّص كل المراحل', icon: 'crown' },
  {
    id: 'stars-5',
    title: 'خمس مرات تلات نجوم',
    desc: 'خد ٣ نجوم في ٥ مراحل',
    icon: 'star',
  },
  {
    id: 'stars-15',
    title: 'نجوم كتير',
    desc: 'خد ٣ نجوم في ١٥ مرحلة',
    icon: 'sparkles',
  },
  {
    id: 'no-hint-5',
    title: 'من غير تلميح',
    desc: 'خلّص ٥ مراحل من غير تلميحات',
    icon: 'zap',
  },
  {
    id: 'no-undo-5',
    title: 'من غير رجوع',
    desc: 'خلّص ٥ مراحل من غير رجوع',
    icon: 'target',
  },
  {
    id: 'perfect-once',
    title: 'حل ممتاز',
    desc: 'خلّص مرحلة بأقل حركات',
    icon: 'droplet',
  },
  {
    id: 'no-extra-hard',
    title: 'من غير زجاجة زيادة',
    desc: 'خلّص مرحلة صعبة أو خبير من غير زجاجة زيادة',
    icon: 'trophy',
  },
  {
    id: 'expert-win',
    title: 'خبير الألوان',
    desc: 'خلّص مرحلة خبير',
    icon: 'trophy',
  },
  {
    id: 'all-challenges',
    title: 'ملك التحديات',
    desc: 'خلّص كل أنواع التحدي مرة',
    icon: 'trophy',
  },
  {
    id: 'daily-3',
    title: 'لاعب كل يوم',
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

const CHALLENGE_MODES: ChallengeMode[] = [
  'limited',
  'perfect',
  'noUndo',
  'noExtra',
  'timed',
  'daily',
];

export function checkAchievements(
  progress: ProgressSnapshot,
  last: LastWinContext,
): string[] {
  const newly: string[] = [];
  const has = (id: string) => progress.achievements[id] || newly.includes(id);
  const unlock = (id: string, ok: boolean) => {
    if (ok && !has(id)) newly.push(id);
  };

  unlock('first-win', completedCount(progress) >= 1 || last.mode === 'daily');
  unlock('ten-wins', completedCount(progress) >= 10);
  unlock('all-levels', completedCount(progress) >= WATER_SORT_LEVELS.length);
  unlock('stars-5', threeStarCount(progress) >= 5);
  unlock('stars-15', threeStarCount(progress) >= 15);
  unlock('no-hint-5', progress.noHintWins >= 5);
  unlock('no-undo-5', progress.noUndoWins >= 5);
  unlock('perfect-once', progress.perfectWins >= 1 || last.moves <= last.minMoves);
  unlock(
    'no-extra-hard',
    last.extraUsed === 0 &&
      (last.difficulty === 'hard' || last.difficulty === 'expert'),
  );
  unlock('expert-win', last.difficulty === 'expert');
  unlock(
    'all-challenges',
    CHALLENGE_MODES.every((m) => (progress.challengeWins[m] || 0) >= 1),
  );
  unlock('daily-3', progress.dailySolved >= 3);

  return newly;
}

export function achievementById(id: string): AchievementDef | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
