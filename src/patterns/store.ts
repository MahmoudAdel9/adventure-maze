import { create } from 'zustand';
import { persist, type PersistStorage, type StorageValue } from 'zustand/middleware';
import { playSfx } from '../audio/sfx';
import { mulberry32 } from '../maze/rng';
import {
  achievementById,
  checkAchievements,
  computeCategoriesCompleted,
  type LastWinContext,
  type ProgressSnapshot,
} from './achievements';
import { getDailyDateKey, getDailyPuzzle } from './daily';
import {
  buildChoices,
  checkAnswer,
  itemKey,
  pickEliminatedDistractor,
} from './engine';
import { buildChallengeQueue } from './generate';
import { PATTERN_LEVELS, getPatternLevel } from './levels';
import { stars as rateStars } from './rating';
import type {
  ChallengeMode,
  GameStatus,
  LevelBest,
  PatternItem,
  PatternPuzzle,
  SessionState,
  WinResult,
} from './types';

const STORAGE_KEY = 'patternMaster.v1';

interface ProgressSlice {
  unlocked: number;
  completed: Record<string, boolean>;
  stars: Record<string, number>;
  best: Record<string, LevelBest>;
  totalCorrect: number;
  achievements: Record<string, boolean>;
  categoriesCompleted: ReturnType<typeof computeCategoriesCompleted>;
  noHintWins: number;
  firstTryStreak: number;
  bestStreak: number;
  challengeBest: Partial<Record<ChallengeMode, number>>;
  challengeWins: Partial<Record<ChallengeMode, number>>;
  daily: Record<string, { stars: number; mistakes: number }>;
}

interface SessionSlice {
  puzzle: PatternPuzzle | null;
  choices: PatternItem[];
  mistakes: number;
  wrongPicks: string[];
  eliminated: string[];
  hintsUsed: number;
  hintStage: number;
  hintText: string | null;
  startedAt: number | null;
  elapsedSec: number;
  mode: ChallengeMode;
  status: GameStatus;
  winInfo: WinResult | null;
  failReason: string | null;
  session: SessionState | null;
  toastAchievements: string[];
}

interface PatternState extends ProgressSlice, SessionSlice {
  isUnlocked: (index: number) => boolean;
  startLevel: (index: number) => void;
  startDaily: () => void;
  startChallenge: (mode: 'timed' | 'perfect' | 'nohint' | 'mixed') => void;
  selectAnswer: (pick: PatternItem) => void;
  requestHint: () => void;
  restart: () => void;
  nextInSession: () => void;
  tickTimer: () => void;
  hideWin: () => void;
  hideFail: () => void;
  clearToasts: () => void;
  dailySolvedCount: () => number;
}

const progressStorage: PersistStorage<ProgressSlice> = {
  getItem: (name) => {
    try {
      const raw = localStorage.getItem(name);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as StorageValue<ProgressSlice> | ProgressSlice;
      if (parsed && typeof parsed === 'object' && 'state' in parsed) {
        return parsed as StorageValue<ProgressSlice>;
      }
      return { state: parsed as ProgressSlice, version: 0 };
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, JSON.stringify(value.state));
    } catch {
      /* ignore */
    }
  },
  removeItem: (name) => {
    localStorage.removeItem(name);
  },
};

function snapshot(s: ProgressSlice): ProgressSnapshot {
  return {
    completed: s.completed,
    stars: s.stars,
    categoriesCompleted: s.categoriesCompleted,
    noHintWins: s.noHintWins,
    firstTryStreak: s.firstTryStreak,
    bestStreak: s.bestStreak,
    challengeWins: s.challengeWins,
    dailySolved: Object.keys(s.daily).length,
    achievements: s.achievements,
  };
}

function freshChoices(puzzle: PatternPuzzle): PatternItem[] {
  const seed = (Date.now() ^ (Math.random() * 1e9)) >>> 0;
  return buildChoices(puzzle, mulberry32(seed));
}

function beginPuzzle(
  puzzle: PatternPuzzle,
  mode: ChallengeMode,
  session: SessionState | null,
  set: (p: Partial<PatternState>) => void,
): void {
  set({
    puzzle,
    choices: freshChoices(puzzle),
    mistakes: 0,
    wrongPicks: [],
    eliminated: [],
    hintsUsed: 0,
    hintStage: 0,
    hintText: null,
    startedAt: Date.now(),
    elapsedSec: 0,
    mode,
    status: 'playing',
    winInfo: null,
    failReason: null,
    session,
  });
}

function applyWin(get: () => PatternState, set: (p: Partial<PatternState>) => void): void {
  const cur = get();
  if (!cur.puzzle) return;

  const elapsedSec = cur.startedAt
    ? Math.max(0, Math.round((Date.now() - cur.startedAt) / 1000))
    : cur.elapsedSec;
  const rating = rateStars(
    { mistakes: cur.mistakes, hintsUsed: cur.hintsUsed, elapsedSec },
    cur.puzzle.thresholds,
  );

  const key =
    cur.mode === 'daily'
      ? cur.puzzle.id
      : cur.mode === 'normal'
        ? String(cur.puzzle.index)
        : null;

  const best = { ...cur.best };
  const starsMap = { ...cur.stars };
  const completed = { ...cur.completed };

  if (key && cur.mode === 'normal' && cur.puzzle.index >= 0) {
    const prev = best[key];
    if (
      !prev ||
      cur.mistakes < prev.mistakes ||
      (cur.mistakes === prev.mistakes && cur.hintsUsed < prev.hints) ||
      (cur.mistakes === prev.mistakes &&
        cur.hintsUsed === prev.hints &&
        elapsedSec < prev.seconds)
    ) {
      best[key] = { mistakes: cur.mistakes, hints: cur.hintsUsed, seconds: elapsedSec };
    }
    const prevStars = starsMap[key] || 0;
    if (rating.stars > prevStars) starsMap[key] = rating.stars;
    completed[key] = true;
  }

  let unlocked = cur.unlocked;
  if (cur.mode === 'normal' && cur.puzzle.index >= 0) {
    unlocked = Math.max(unlocked, Math.min(PATTERN_LEVELS.length, cur.puzzle.index + 2));
  }

  let noHintWins = cur.noHintWins;
  if (cur.hintsUsed === 0) noHintWins += 1;

  let firstTryStreak = cur.firstTryStreak;
  let bestStreak = cur.bestStreak;
  if (cur.mistakes === 0) {
    firstTryStreak += 1;
    bestStreak = Math.max(bestStreak, firstTryStreak);
  } else {
    firstTryStreak = 0;
  }

  const daily = { ...cur.daily };
  if (cur.mode === 'daily') {
    const dk = getDailyDateKey();
    const prev = daily[dk];
    if (!prev || rating.stars > prev.stars || cur.mistakes < prev.mistakes) {
      daily[dk] = { stars: rating.stars, mistakes: cur.mistakes };
    }
  }

  const challengeWins = { ...cur.challengeWins };
  const challengeBest = { ...cur.challengeBest };
  // Challenge session completion is handled in nextInSession / session end

  const categoriesCompleted = computeCategoriesCompleted(completed);

  const lastWin: LastWinContext = {
    levelIndex: cur.puzzle.index,
    category: cur.puzzle.category,
    difficulty: cur.puzzle.difficulty,
    mistakes: cur.mistakes,
    hintsUsed: cur.hintsUsed,
    stars: rating.stars,
    mode: cur.mode,
  };

  const draft: ProgressSlice = {
    unlocked,
    completed,
    stars: starsMap,
    best,
    totalCorrect: cur.totalCorrect + 1,
    achievements: { ...cur.achievements },
    categoriesCompleted,
    noHintWins,
    firstTryStreak,
    bestStreak,
    challengeBest,
    challengeWins,
    daily,
  };

  const newly = checkAchievements(snapshot(draft), lastWin);
  for (const id of newly) draft.achievements[id] = true;
  if (newly.length) playSfx('achievement');

  playSfx('patternCorrect');
  playSfx('levelComplete');

  const winInfo: WinResult = {
    stars: rating.stars,
    label: rating.label,
    mistakes: cur.mistakes,
    hintsUsed: cur.hintsUsed,
    elapsedSec,
    mode: cur.mode,
    explanation: cur.puzzle.explanation,
    newAchievements: newly,
  };

  // In challenge modes (except daily/normal), don't show full win overlay per puzzle —
  // advance via session. Timed keeps going until time ends.
  if (cur.session && cur.mode !== 'daily' && cur.mode !== 'normal') {
    const session: SessionState = {
      ...cur.session,
      score: cur.session.score + 1,
    };
    set({
      ...draft,
      status: 'solved',
      elapsedSec,
      winInfo,
      session,
      toastAchievements: newly.map((id) => achievementById(id)?.title || id),
    });
    return;
  }

  set({
    ...draft,
    status: 'solved',
    elapsedSec,
    winInfo,
    toastAchievements: newly.map((id) => achievementById(id)?.title || id),
  });
}

function failSession(
  get: () => PatternState,
  set: (p: Partial<PatternState>) => void,
  reason: string,
): void {
  const cur = get();
  playSfx('patternWrong');
  const challengeBest = { ...cur.challengeBest };
  const challengeWins = { ...cur.challengeWins };
  if (cur.session) {
    const mode = cur.session.mode;
    const score = cur.session.score;
    const prev = challengeBest[mode] ?? 0;
    if (score > prev) challengeBest[mode] = score;
    if (mode !== 'timed' && score >= (cur.session.queue.length || 0) && score > 0) {
      challengeWins[mode] = (challengeWins[mode] || 0) + 1;
    }
  }
  set({
    status: 'failed',
    failReason: reason,
    challengeBest,
    challengeWins,
  });
}

export const usePatternStore = create<PatternState>()(
  persist(
    (set, get) => ({
      unlocked: 1,
      completed: {},
      stars: {},
      best: {},
      totalCorrect: 0,
      achievements: {},
      categoriesCompleted: {},
      noHintWins: 0,
      firstTryStreak: 0,
      bestStreak: 0,
      challengeBest: {},
      challengeWins: {},
      daily: {},

      puzzle: null,
      choices: [],
      mistakes: 0,
      wrongPicks: [],
      eliminated: [],
      hintsUsed: 0,
      hintStage: 0,
      hintText: null,
      startedAt: null,
      elapsedSec: 0,
      mode: 'normal',
      status: 'playing',
      winInfo: null,
      failReason: null,
      session: null,
      toastAchievements: [],

      isUnlocked: (index) => {
        const { unlocked } = get();
        return index >= 0 && index < unlocked && index < PATTERN_LEVELS.length;
      },

      dailySolvedCount: () => Object.keys(get().daily).length,

      startLevel: (index) => {
        const level = getPatternLevel(index);
        if (!level) return;
        if (!get().isUnlocked(index)) return;
        beginPuzzle(level, 'normal', null, set);
      },

      startDaily: () => {
        beginPuzzle(getDailyPuzzle(), 'daily', null, set);
      },

      startChallenge: (mode) => {
        const seed = (Date.now() ^ (Math.random() * 1e9)) >>> 0;
        const count = mode === 'timed' ? 40 : 8;
        const queue = buildChallengeQueue(seed, mode, count);
        const deadline = mode === 'timed' ? Date.now() + 60_000 : null;
        const session: SessionState = {
          mode,
          queue,
          index: 0,
          score: 0,
          deadline,
          remainingSec: mode === 'timed' ? 60 : null,
          hintsDisabled: mode === 'nohint',
        };
        const first = queue[0];
        if (!first) return;
        beginPuzzle(first, mode, session, set);
      },

      selectAnswer: (pick) => {
        const cur = get();
        if (cur.status !== 'playing' || !cur.puzzle) return;

        playSfx('patternSelect');
        const key = itemKey(pick);

        if (cur.wrongPicks.includes(key) || cur.eliminated.includes(key)) return;

        if (checkAnswer(cur.puzzle, pick)) {
          applyWin(get, set);
          return;
        }

        // Wrong answer
        playSfx('patternWrong');
        const mistakes = cur.mistakes + 1;
        const wrongPicks = [...cur.wrongPicks, key];

        if (cur.mode === 'perfect') {
          set({ mistakes, wrongPicks });
          failSession(get, set, 'أخطأت مرة — انتهت الجولة المثالية');
          return;
        }

        set({ mistakes, wrongPicks, firstTryStreak: 0 });
      },

      requestHint: () => {
        const cur = get();
        if (!cur.puzzle || cur.status !== 'playing') return;
        if (cur.session?.hintsDisabled) return;
        if (cur.hintStage >= cur.puzzle.hints.length + 1) return;

        playSfx('hint');
        const nextStage = cur.hintStage + 1;
        let hintText = cur.hintText;
        let eliminated = cur.eliminated;

        if (nextStage <= cur.puzzle.hints.length) {
          hintText = cur.puzzle.hints[nextStage - 1] ?? hintText;
        } else {
          // Eliminate one distractor
          const elim = pickEliminatedDistractor(cur.puzzle, [
            ...cur.wrongPicks,
            ...cur.eliminated,
          ]);
          if (elim) {
            eliminated = [...eliminated, itemKey(elim)];
          }
        }

        set({
          hintStage: nextStage,
          hintsUsed: cur.hintsUsed + 1,
          hintText,
          eliminated,
        });
      },

      restart: () => {
        const { puzzle, mode, session } = get();
        if (!puzzle) return;
        if (session && mode !== 'normal' && mode !== 'daily') {
          // Restart current challenge puzzle only (keep session score)
          beginPuzzle(puzzle, mode, session, set);
          return;
        }
        beginPuzzle(puzzle, mode, null, set);
      },

      nextInSession: () => {
        const cur = get();
        if (!cur.session) return;

        const session = cur.session;
        const nextIdx = session.index + 1;

        // Timed: keep going until time runs out; recycle queue if needed
        if (session.mode === 'timed') {
          if (session.deadline && Date.now() >= session.deadline) {
            const challengeBest = { ...cur.challengeBest };
            const challengeWins = { ...cur.challengeWins };
            const score = session.score;
            if (score > (challengeBest.timed ?? 0)) challengeBest.timed = score;
            if (score >= 5) challengeWins.timed = (challengeWins.timed || 0) + 1;

            const draft: ProgressSlice = {
              unlocked: cur.unlocked,
              completed: cur.completed,
              stars: cur.stars,
              best: cur.best,
              totalCorrect: cur.totalCorrect,
              achievements: { ...cur.achievements },
              categoriesCompleted: cur.categoriesCompleted,
              noHintWins: cur.noHintWins,
              firstTryStreak: cur.firstTryStreak,
              bestStreak: cur.bestStreak,
              challengeBest,
              challengeWins,
              daily: cur.daily,
            };
            const newly = checkAchievements(snapshot(draft));
            for (const id of newly) draft.achievements[id] = true;

            set({
              ...draft,
              status: 'failed',
              failReason: `انتهى الوقت! أحسنت — حلّيت ${score}`,
              toastAchievements: newly.map((id) => achievementById(id)?.title || id),
            });
            return;
          }

          let queue = session.queue;
          let idx = nextIdx;
          if (idx >= queue.length) {
            const more = buildChallengeQueue(
              (Date.now() ^ (Math.random() * 1e9)) >>> 0,
              'timed',
              20,
            );
            queue = [...queue, ...more];
          }
          const next = queue[idx]!;
          beginPuzzle(
            next,
            'timed',
            { ...session, queue, index: idx },
            set,
          );
          return;
        }

        // Fixed-length challenges
        if (nextIdx >= session.queue.length) {
          const challengeBest = { ...cur.challengeBest };
          const challengeWins = { ...cur.challengeWins };
          const score = session.score;
          const mode = session.mode;
          if (score > (challengeBest[mode] ?? 0)) challengeBest[mode] = score;
          challengeWins[mode] = (challengeWins[mode] || 0) + 1;

          const draft: ProgressSlice = {
            unlocked: cur.unlocked,
            completed: cur.completed,
            stars: cur.stars,
            best: cur.best,
            totalCorrect: cur.totalCorrect,
            achievements: { ...cur.achievements },
            categoriesCompleted: cur.categoriesCompleted,
            noHintWins: cur.noHintWins,
            firstTryStreak: cur.firstTryStreak,
            bestStreak: cur.bestStreak,
            challengeBest,
            challengeWins,
            daily: cur.daily,
          };
          const newly = checkAchievements(snapshot(draft));
          for (const id of newly) draft.achievements[id] = true;
          if (newly.length) playSfx('achievement');
          playSfx('levelComplete');

          set({
            ...draft,
            status: 'solved',
            winInfo: {
              stars: 3,
              label: 'أكملت التحدي!',
              mistakes: 0,
              hintsUsed: 0,
              elapsedSec: cur.elapsedSec,
              mode,
              explanation: `أحسنت! أكملت ${score} ألغاز.`,
              newAchievements: newly,
            },
            toastAchievements: newly.map((id) => achievementById(id)?.title || id),
            session: { ...session, index: nextIdx },
          });
          return;
        }

        const next = session.queue[nextIdx]!;
        beginPuzzle(next, session.mode, { ...session, index: nextIdx }, set);
      },

      tickTimer: () => {
        const { mode, session, status, startedAt } = get();
        if (status !== 'playing') return;

        if (startedAt) {
          set({ elapsedSec: Math.max(0, Math.round((Date.now() - startedAt) / 1000)) });
        }

        if (mode !== 'timed' || !session?.deadline) return;
        const remaining = Math.max(0, Math.ceil((session.deadline - Date.now()) / 1000));
        set({ session: { ...session, remainingSec: remaining } });
        if (remaining <= 0) {
          failSession(get, set, `انتهى الوقت! أحسنت — حلّيت ${session.score}`);
          const cur = get();
          const challengeBest = { ...cur.challengeBest };
          const challengeWins = { ...cur.challengeWins };
          if (session.score > (challengeBest.timed ?? 0)) {
            challengeBest.timed = session.score;
          }
          if (session.score >= 5) {
            challengeWins.timed = (challengeWins.timed || 0) + 1;
          }
          const draft = { ...cur, challengeBest, challengeWins };
          const newly = checkAchievements(snapshot(draft));
          for (const id of newly) draft.achievements[id] = true;
          set({
            challengeBest,
            challengeWins,
            achievements: draft.achievements,
            toastAchievements: newly.map((id) => achievementById(id)?.title || id),
          });
        }
      },

      hideWin: () => set({ winInfo: null }),
      hideFail: () => set({ failReason: null, status: 'playing' }),
      clearToasts: () => set({ toastAchievements: [] }),
    }),
    {
      name: STORAGE_KEY,
      storage: progressStorage,
      partialize: (state) => ({
        unlocked: state.unlocked,
        completed: state.completed,
        stars: state.stars,
        best: state.best,
        totalCorrect: state.totalCorrect,
        achievements: state.achievements,
        categoriesCompleted: state.categoriesCompleted,
        noHintWins: state.noHintWins,
        firstTryStreak: state.firstTryStreak,
        bestStreak: state.bestStreak,
        challengeBest: state.challengeBest,
        challengeWins: state.challengeWins,
        daily: state.daily,
      }),
    },
  ),
);
