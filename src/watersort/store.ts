import { create } from 'zustand';
import { persist, type PersistStorage, type StorageValue } from 'zustand/middleware';
import { playSfx } from '@/audio/sfx';
import {
  achievementById,
  checkAchievements,
  type LastWinContext,
  type ProgressSnapshot,
} from './achievements';
import { getDailyDateKey, getDailyPuzzle } from './daily';
import {
  canPour,
  clonePuzzle,
  isBottleComplete,
  isSolved,
  pour,
  undoPour,
} from './engine';
import { getWaterSortLevel, puzzleFromLevel, WATER_SORT_LEVELS } from './levels';
import { stars as rateStars } from './rating';
import { nextMove } from './solver';
import type {
  ChallengeMode,
  GameStatus,
  HintInfo,
  PendingPour,
  PourRecord,
  Puzzle,
  WaterSortLevel,
  WinResult,
} from './types';

const STORAGE_KEY = 'waterSort.v1';
const FREE_HINTS = 3;
const HINT_MS = 3500;

interface ProgressSlice {
  unlocked: number;
  best: Record<string, number>;
  stars: Record<string, number>;
  completed: Record<string, boolean>;
  achievements: Record<string, boolean>;
  totalHintsUsed: number;
  noHintWins: number;
  noUndoWins: number;
  noExtraWins: number;
  perfectWins: number;
  challengeWins: Partial<Record<ChallengeMode, number>>;
  daily: Record<string, { moves: number; stars: number }>;
}

interface SessionSlice {
  level: WaterSortLevel | null;
  puzzle: Puzzle | null;
  history: PourRecord[];
  moves: number;
  selected: number | null;
  pendingPour: PendingPour | null;
  hintsLeft: number;
  hintsUsed: number;
  undosUsed: number;
  extraUsed: number;
  extraLeft: number;
  hint: HintInfo | null;
  hintTimer: number | null;
  mode: ChallengeMode;
  deadline: number | null;
  remainingSec: number | null;
  status: GameStatus;
  winInfo: WinResult | null;
  failReason: string | null;
  shake: number | null;
  completedFlash: number[];
  toastAchievements: string[];
}

interface WaterSortState extends ProgressSlice, SessionSlice {
  isUnlocked: (index: number) => boolean;
  startLevel: (index: number, mode?: ChallengeMode) => void;
  startDaily: () => void;
  tapBottle: (index: number) => void;
  finishPour: () => void;
  undo: () => void;
  restart: () => void;
  addExtraBottle: () => void;
  requestHint: () => void;
  clearHint: () => void;
  tickTimer: () => void;
  hideWin: () => void;
  hideFail: () => void;
  clearToasts: () => void;
  clearShake: () => void;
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

function progressSnapshot(s: ProgressSlice): ProgressSnapshot {
  return {
    completed: s.completed,
    stars: s.stars,
    best: s.best,
    noHintWins: s.noHintWins,
    noUndoWins: s.noUndoWins,
    noExtraWins: s.noExtraWins,
    perfectWins: s.perfectWins,
    challengeWins: s.challengeWins,
    dailySolved: Object.keys(s.daily).length,
    achievements: s.achievements,
  };
}

function applyWin(get: () => WaterSortState, set: (p: Partial<WaterSortState>) => void): void {
  const cur = get();
  if (!cur.level || !cur.puzzle) return;

  const rating = rateStars(cur.moves, cur.level.thresholds, {
    extraUsed: cur.extraUsed,
  });
  const key = cur.mode === 'daily' ? cur.level.id : String(cur.level.index);

  const best = { ...cur.best };
  if (cur.mode !== 'daily') {
    const prev = best[key];
    if (prev == null || cur.moves < prev) best[key] = cur.moves;
  }

  const starsMap = { ...cur.stars };
  if (cur.mode !== 'daily') {
    const prevStars = starsMap[key] || 0;
    if (rating.stars > prevStars) starsMap[key] = rating.stars;
  }

  const completed = { ...cur.completed };
  if (cur.mode !== 'daily' && cur.level.index >= 0) {
    completed[key] = true;
  }

  let unlocked = cur.unlocked;
  if (cur.mode === 'normal' && cur.level.index >= 0) {
    unlocked = Math.max(
      unlocked,
      Math.min(WATER_SORT_LEVELS.length, cur.level.index + 2),
    );
  }

  let noHintWins = cur.noHintWins;
  if (cur.hintsUsed === 0) noHintWins += 1;

  let noUndoWins = cur.noUndoWins;
  if (cur.undosUsed === 0) noUndoWins += 1;

  let noExtraWins = cur.noExtraWins;
  if (cur.extraUsed === 0) noExtraWins += 1;

  let perfectWins = cur.perfectWins;
  if (cur.moves <= cur.level.minMoves) perfectWins += 1;

  const challengeWins = { ...cur.challengeWins };
  if (cur.mode !== 'normal') {
    challengeWins[cur.mode] = (challengeWins[cur.mode] || 0) + 1;
  }

  const daily = { ...cur.daily };
  if (cur.mode === 'daily') {
    const dk = getDailyDateKey();
    const prev = daily[dk];
    if (!prev || cur.moves < prev.moves) {
      daily[dk] = { moves: cur.moves, stars: rating.stars };
    }
  }

  const lastWin: LastWinContext = {
    levelIndex: cur.level.index,
    difficulty: cur.level.difficulty,
    moves: cur.moves,
    minMoves: cur.level.minMoves,
    stars: rating.stars,
    hintsUsed: cur.hintsUsed,
    undosUsed: cur.undosUsed,
    extraUsed: cur.extraUsed,
    mode: cur.mode,
  };

  const draft: ProgressSlice = {
    unlocked,
    best,
    stars: starsMap,
    completed,
    achievements: { ...cur.achievements },
    totalHintsUsed: cur.totalHintsUsed,
    noHintWins,
    noUndoWins,
    noExtraWins,
    perfectWins,
    challengeWins,
    daily,
  };

  const newly = checkAchievements(progressSnapshot(draft), lastWin);
  for (const id of newly) draft.achievements[id] = true;
  if (newly.length) playSfx('achievement');

  playSfx('levelComplete');

  set({
    ...draft,
    status: 'won',
    selected: null,
    pendingPour: null,
    winInfo: {
      stars: rating.stars,
      label: rating.label,
      moves: cur.moves,
      optimal: cur.level.minMoves,
      hintsUsed: cur.hintsUsed,
      extraUsed: cur.extraUsed,
      mode: cur.mode,
      newAchievements: newly,
    },
    toastAchievements: newly.map((id) => achievementById(id)?.title || id),
  });
}

function fail(set: (p: Partial<WaterSortState>) => void, reason: string): void {
  playSfx('pourInvalid');
  set({ status: 'failed', failReason: reason, selected: null, pendingPour: null });
}

function clearSessionTimers(get: () => WaterSortState): void {
  const { hintTimer } = get();
  if (hintTimer) window.clearTimeout(hintTimer);
}

export const useWaterSortStore = create<WaterSortState>()(
  persist(
    (set, get) => ({
      unlocked: 1,
      best: {},
      stars: {},
      completed: {},
      achievements: {},
      totalHintsUsed: 0,
      noHintWins: 0,
      noUndoWins: 0,
      noExtraWins: 0,
      perfectWins: 0,
      challengeWins: {},
      daily: {},

      level: null,
      puzzle: null,
      history: [],
      moves: 0,
      selected: null,
      pendingPour: null,
      hintsLeft: FREE_HINTS,
      hintsUsed: 0,
      undosUsed: 0,
      extraUsed: 0,
      extraLeft: 0,
      hint: null,
      hintTimer: null,
      mode: 'normal',
      deadline: null,
      remainingSec: null,
      status: 'playing',
      winInfo: null,
      failReason: null,
      shake: null,
      completedFlash: [],
      toastAchievements: [],

      isUnlocked: (index) => {
        const { unlocked } = get();
        return index >= 0 && index < unlocked && index < WATER_SORT_LEVELS.length;
      },

      dailySolvedCount: () => Object.keys(get().daily).length,

      startLevel: (index, mode = 'normal') => {
        const level = getWaterSortLevel(index);
        if (!level) return;
        if (mode === 'normal' && !get().isUnlocked(index)) return;

        clearSessionTimers(get);
        const deadline =
          mode === 'timed' ? Date.now() + level.timeLimitSec * 1000 : null;

        set({
          level,
          puzzle: puzzleFromLevel(level),
          history: [],
          moves: 0,
          selected: null,
          pendingPour: null,
          hintsLeft: FREE_HINTS,
          hintsUsed: 0,
          undosUsed: 0,
          extraUsed: 0,
          extraLeft: mode === 'noExtra' ? 0 : level.extraBottles,
          hint: null,
          hintTimer: null,
          mode,
          deadline,
          remainingSec: mode === 'timed' ? level.timeLimitSec : null,
          status: 'playing',
          winInfo: null,
          failReason: null,
          shake: null,
          completedFlash: [],
        });
      },

      startDaily: () => {
        const level = getDailyPuzzle();
        clearSessionTimers(get);
        set({
          level,
          puzzle: puzzleFromLevel(level),
          history: [],
          moves: 0,
          selected: null,
          pendingPour: null,
          hintsLeft: FREE_HINTS,
          hintsUsed: 0,
          undosUsed: 0,
          extraUsed: 0,
          extraLeft: level.extraBottles,
          hint: null,
          hintTimer: null,
          mode: 'daily',
          deadline: null,
          remainingSec: null,
          status: 'playing',
          winInfo: null,
          failReason: null,
          shake: null,
          completedFlash: [],
        });
      },

      tapBottle: (index) => {
        const cur = get();
        if (
          cur.status !== 'playing' ||
          !cur.puzzle ||
          !cur.level ||
          cur.pendingPour
        ) {
          return;
        }
        if (index < 0 || index >= cur.puzzle.bottles.length) return;

        // Deselect
        if (cur.selected === index) {
          set({ selected: null });
          return;
        }

        // Select source
        if (cur.selected == null) {
          const bottle = cur.puzzle.bottles[index]!;
          if (!bottle.length) {
            playSfx('pourInvalid');
            set({ shake: index });
            return;
          }
          if (isBottleComplete(bottle, cur.puzzle.capacity)) {
            playSfx('pourInvalid');
            set({ shake: index });
            return;
          }
          playSfx('pourSelect');
          set({ selected: index, shake: null });
          return;
        }

        // Attempt pour selected → index
        const from = cur.selected;
        const reason = canPour(cur.puzzle, from, index);
        if (reason !== 'ok') {
          // Switch selection to new bottle if it can be a source
          const bottle = cur.puzzle.bottles[index]!;
          if (
            bottle.length &&
            !isBottleComplete(bottle, cur.puzzle.capacity)
          ) {
            playSfx('pourSelect');
            set({ selected: index, shake: null });
            return;
          }
          playSfx('pourInvalid');
          set({ shake: index });
          return;
        }

        const preview = pour(cur.puzzle, from, index);
        if (!preview) {
          playSfx('pourInvalid');
          set({ shake: index });
          return;
        }

        playSfx('pour');
        cur.clearHint();
        set({
          selected: null,
          pendingPour: {
            from,
            to: index,
            color: preview.record.color,
            count: preview.record.count,
          },
          shake: null,
        });
      },

      finishPour: () => {
        const cur = get();
        if (!cur.pendingPour || !cur.puzzle || !cur.level) return;
        if (cur.status !== 'playing') {
          set({ pendingPour: null });
          return;
        }

        const result = pour(cur.puzzle, cur.pendingPour.from, cur.pendingPour.to);
        if (!result) {
          set({ pendingPour: null });
          return;
        }

        const moves = cur.moves + 1;
        const history = [...cur.history, result.record];

        const flash: number[] = [];
        for (let i = 0; i < result.puzzle.bottles.length; i++) {
          const wasComplete = isBottleComplete(
            cur.puzzle.bottles[i]!,
            cur.puzzle.capacity,
          );
          const nowComplete = isBottleComplete(
            result.puzzle.bottles[i]!,
            result.puzzle.capacity,
          );
          if (!wasComplete && nowComplete) flash.push(i);
        }
        if (flash.length) playSfx('bottleDone');

        set({
          puzzle: result.puzzle,
          history,
          moves,
          pendingPour: null,
          completedFlash: flash,
        });

        if (isSolved(result.puzzle)) {
          if (cur.mode === 'perfect' && moves > cur.level.thresholds.three) {
            fail(set, 'تجاوزت عدد الحركات للحل المثالي');
            return;
          }
          if (cur.mode === 'limited' && moves > cur.level.moveLimit) {
            fail(set, 'نفدت الحركات المسموحة');
            return;
          }
          applyWin(get, set);
          return;
        }

        if (cur.mode === 'limited' && moves >= cur.level.moveLimit) {
          fail(set, 'نفدت الحركات المسموحة');
        }
      },

      undo: () => {
        const cur = get();
        if (
          cur.status !== 'playing' ||
          !cur.history.length ||
          !cur.puzzle ||
          cur.pendingPour ||
          cur.mode === 'noUndo'
        ) {
          return;
        }
        cur.clearHint();
        const record = cur.history[cur.history.length - 1]!;
        const prev = undoPour(cur.puzzle, record);
        set({
          history: cur.history.slice(0, -1),
          puzzle: prev,
          moves: Math.max(0, cur.moves - 1),
          undosUsed: cur.undosUsed + 1,
          selected: null,
          completedFlash: [],
        });
      },

      restart: () => {
        const { level, mode } = get();
        if (!level) return;
        clearSessionTimers(get);
        const deadline =
          mode === 'timed' ? Date.now() + level.timeLimitSec * 1000 : null;
        set({
          puzzle: puzzleFromLevel(level),
          history: [],
          moves: 0,
          selected: null,
          pendingPour: null,
          hintsLeft: FREE_HINTS,
          hintsUsed: 0,
          undosUsed: 0,
          extraUsed: 0,
          extraLeft: mode === 'noExtra' ? 0 : level.extraBottles,
          hint: null,
          hintTimer: null,
          deadline,
          remainingSec: mode === 'timed' ? level.timeLimitSec : null,
          status: 'playing',
          winInfo: null,
          failReason: null,
          shake: null,
          completedFlash: [],
        });
      },

      addExtraBottle: () => {
        const cur = get();
        if (
          cur.status !== 'playing' ||
          !cur.puzzle ||
          cur.pendingPour ||
          cur.extraLeft <= 0 ||
          cur.mode === 'noExtra'
        ) {
          return;
        }
        const puzzle = clonePuzzle(cur.puzzle);
        puzzle.bottles.push([]);
        set({
          puzzle,
          extraLeft: cur.extraLeft - 1,
          extraUsed: cur.extraUsed + 1,
          selected: null,
        });
      },

      requestHint: () => {
        const { puzzle, status, hintsLeft, hintTimer, pendingPour } = get();
        if (!puzzle || status !== 'playing' || hintsLeft <= 0 || pendingPour) return;
        const h = nextMove(puzzle);
        if (!h) return;
        if (hintTimer) window.clearTimeout(hintTimer);
        playSfx('hint');
        const timer = window.setTimeout(() => {
          set({ hint: null, hintTimer: null });
        }, HINT_MS);
        set({
          hint: h,
          hintsLeft: hintsLeft - 1,
          hintsUsed: get().hintsUsed + 1,
          totalHintsUsed: get().totalHintsUsed + 1,
          hintTimer: timer,
        });
      },

      clearHint: () => {
        const { hintTimer } = get();
        if (hintTimer) window.clearTimeout(hintTimer);
        set({ hint: null, hintTimer: null });
      },

      tickTimer: () => {
        const { mode, deadline, status } = get();
        if (mode !== 'timed' || !deadline || status !== 'playing') return;
        const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
        set({ remainingSec: remaining });
        if (remaining <= 0) fail(set, 'انتهى الوقت');
      },

      hideWin: () => set({ winInfo: null }),
      hideFail: () => set({ failReason: null, status: 'playing' }),
      clearToasts: () => set({ toastAchievements: [] }),
      clearShake: () => set({ shake: null }),
    }),
    {
      name: STORAGE_KEY,
      storage: progressStorage,
      partialize: (state) => ({
        unlocked: state.unlocked,
        best: state.best,
        stars: state.stars,
        completed: state.completed,
        achievements: state.achievements,
        totalHintsUsed: state.totalHintsUsed,
        noHintWins: state.noHintWins,
        noUndoWins: state.noUndoWins,
        noExtraWins: state.noExtraWins,
        perfectWins: state.perfectWins,
        challengeWins: state.challengeWins,
        daily: state.daily,
      }),
    },
  ),
);
