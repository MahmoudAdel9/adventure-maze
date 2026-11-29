import { BOX_LEVELS } from './levels';
import type { ChallengeMode, Difficulty } from './types';

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  icon:
    | 'flag'
    | 'star'
    | 'sparkles'
    | 'trophy'
    | 'target'
    | 'zap'
    | 'calendar'
    | 'crown'
    | 'package';
}

export interface ProgressSnapshot {
  completed: Record<string, boolean>;
  stars: Record<string, number>;
  bestMoves: Record<string, number>;
  bestPushes: Record<string, number>;
  noHintWins: number;
  noUndoWins: number;
  perfectWins: number;
  minPushWins: number;
  noRestartStreak: number;
  mechanicWins: Record<string, boolean>;
  challengeWins: Partial<Record<ChallengeMode, number>>;
  dailySolved: number;
  achievements: Record<string, boolean>;
}

export interface LastWinContext {
  levelIndex: number;
  difficulty: Difficulty;
  moves: number;
  pushes: number;
  minMoves: number;
  minPushes: number;
  stars: number;
  hintsUsed: number;
  undosUsed: number;
  restartsUsed: number;
  mode: ChallengeMode;
  mechanic?: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-win', title: 'أول فوز', desc: 'خلّص مرحلة', icon: 'flag' },
  { id: 'ten-wins', title: 'عشرة مراحل', desc: 'خلّص ١٠ مراحل', icon: 'flag' },
  { id: 'all-levels', title: 'بطل الصناديق', desc: 'خلّص كل المراحل', icon: 'crown' },
  {
    id: 'stars-5',
    title: 'خمس نجوم ثلاثية',
    desc: 'خد ٣ نجوم في ٥ مراحل',
    icon: 'star',
  },
  {
    id: 'stars-15',
    title: 'خمس عشرة نجمة',
    desc: 'خد ٣ نجوم في ١٥ مرحلة',
    icon: 'sparkles',
  },
  {
    id: 'no-hint-5',
    title: 'مفكر لوحدك',
    desc: 'خلّص ٥ مراحل من غير تلميحات',
    icon: 'zap',
  },
  {
    id: 'no-undo-5',
    title: 'واثق الخطوة',
    desc: 'خلّص ٥ مراحل من غير رجوع',
    icon: 'target',
  },
  {
    id: 'perfect-once',
    title: 'حل مثالي',
    desc: 'خلّص مرحلة بأقل عدد حركات',
    icon: 'package',
  },
  {
    id: 'min-push',
    title: 'زقّات قليلة',
    desc: 'خلّص مرحلة بأقل عدد زقّات',
    icon: 'package',
  },
  {
    id: 'no-restart-3',
    title: 'من أول مرة',
    desc: 'خلّص ٣ مراحل ورا بعض من غير إعادة',
    icon: 'trophy',
  },
  {
    id: 'mechanic-key',
    title: 'صاحب المفاتيح',
    desc: 'خلّص مرحلة فيها مفتاح',
    icon: 'trophy',
  },
  {
    id: 'mechanic-ice',
    title: 'متزحلق',
    desc: 'خلّص مرحلة فيها جليد',
    icon: 'trophy',
  },
  {
    id: 'expert-win',
    title: 'خبير الصناديق',
    desc: 'خلّص مرحلة بمستوى خبير',
    icon: 'trophy',
  },
  {
    id: 'all-challenges',
    title: 'متحدي محترف',
    desc: 'خلّص كل أنواع التحدي مرة',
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

const CHALLENGE_MODES: ChallengeMode[] = [
  'limited',
  'perfect',
  'noUndo',
  'timed',
  'sequence',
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
  unlock('all-levels', completedCount(progress) >= BOX_LEVELS.length);
  unlock('stars-5', threeStarCount(progress) >= 5);
  unlock('stars-15', threeStarCount(progress) >= 15);
  unlock('no-hint-5', progress.noHintWins >= 5);
  unlock('no-undo-5', progress.noUndoWins >= 5);
  unlock('perfect-once', progress.perfectWins >= 1 || last.moves <= last.minMoves);
  unlock('min-push', progress.minPushWins >= 1 || last.pushes <= last.minPushes);
  unlock('no-restart-3', progress.noRestartStreak >= 3);
  unlock('mechanic-key', !!progress.mechanicWins.key);
  unlock('mechanic-ice', !!progress.mechanicWins.ice);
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

/** Detect which intro mechanic a level uses (for achievement tracking). */
export function levelMechanic(levelIndex: number): string | undefined {
  if (levelIndex < 0 || levelIndex >= BOX_LEVELS.length) return undefined;
  const lvl = BOX_LEVELS[levelIndex]!;
  const tiles = lvl.grid.tiles.flat();
  if (tiles.some((t) => t.kind === 'key')) return 'key';
  if (tiles.some((t) => t.kind === 'ice')) return 'ice';
  if (tiles.some((t) => t.kind === 'switch')) return 'switch';
  if (tiles.some((t) => t.kind === 'teleport')) return 'teleport';
  if (tiles.some((t) => t.kind === 'fragile')) return 'fragile';
  if (tiles.some((t) => t.kind === 'oneWay')) return 'oneWay';
  if (lvl.grid.obstacles.length) return 'obstacle';
  return undefined;
}
