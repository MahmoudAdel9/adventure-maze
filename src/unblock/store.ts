import { create } from 'zustand';
import { persist, type PersistStorage, type StorageValue } from 'zustand/middleware';
import { playSfx } from '../audio/sfx';
import {
  achievementById,
  checkAchievements,
  type LastWinContext,
  type ProgressSnapshot,
} from './achievements';
import { getDailyDateKey, getDailyPuzzle } from './daily';
import { applyMove, cloneBoard, isSolved, parseBoard } from './engine';
import { UNBLOCK_LEVELS, getUnblockLevel } from './levels';
import { stars as rateStars } from './rating';
import { hint as solveHint } from './solver';
import type {
  Board,
  ChallengeMode,
  GameStatus,
  HintInfo,
  UnblockLevel,
  WinResult,
} from './types';

const STORAGE_KEY = 'unblockIt.v1';
const FREE_HINTS = 3;
const HINT_MS = 2500;

interface ProgressSlice {
  unlocked: number;
  best: Record<string, number>;
  stars: Record<string, number>;
  completed: Record<string, boolean>;
  achievements: Record<string, boolean>;
  noHintWins: number;
  perfectWins: number;
  challengeWins: Partial<Record<ChallengeMode, number>>;
  daily: Record<string, { moves: number; stars: number }>;
}

interface SessionSlice {
  level: UnblockLevel | null;
  board: Board | null;
  history: Board[];
  moves: number;
  hintsLeft: number;
  hintsUsed: number;
  hint: HintInfo | null;
  hintTimer: number | null;
  mode: ChallengeMode;
  deadline: number | null;
  remainingSec: number | null;
  status: GameStatus;
  escaping: boolean;
  winInfo: WinResult | null;
  failReason: string | null;
  toastAchievements: string[];
}

interface UnblockState extends ProgressSlice, SessionSlice {
  isUnlocked: (index: number) => boolean;
  startLevel: (index: number, mode?: ChallengeMode) => void;
  startDaily: () => void;
  move: (id: string, delta: number) => boolean;
  undo: () => void;
  restart: () => void;
  requestHint: () => void;
  clearHint: () => void;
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

function progressSnapshot(s: ProgressSlice & { daily: ProgressSlice['daily'] }): ProgressSnapshot {
  return {
    completed: s.completed,
    stars: s.stars,
    best: s.best,
    noHintWins: s.noHintWins,
    perfectWins: s.perfectWins,
    challengeWins: s.challengeWins,
    dailySolved: Object.keys(s.daily).length,
    achievements: s.achievements,
  };
}

function applyWin(get: () => UnblockState, set: (p: Partial<UnblockState>) => void): void {
  const cur = get();
  if (!cur.level || !cur.board) return;

  const rating = rateStars(cur.moves, cur.level.thresholds);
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
    unlocked = Math.max(unlocked, Math.min(UNBLOCK_LEVELS.length, cur.level.index + 2));
  }

  let noHintWins = cur.noHintWins;
  if (cur.hintsUsed === 0) noHintWins += 1;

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
    mode: cur.mode,
  };

  const draft: ProgressSlice = {
    unlocked,
    best,
    stars: starsMap,
    completed,
    achievements: { ...cur.achievements },
    noHintWins,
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
    escaping: true,
    winInfo: {
      stars: rating.stars,
      label: rating.label,
      moves: cur.moves,
      optimal: cur.level.minMoves,
      hintsUsed: cur.hintsUsed,
      mode: cur.mode,
      newAchievements: newly,
    },
    toastAchievements: newly.map((id) => achievementById(id)?.title || id),
  });

  // Clear escaping after short animation window (UI also handles)
  window.setTimeout(() => {
    if (get().status === 'won') set({ escaping: false });
  }, 700);
}

function fail(set: (p: Partial<UnblockState>) => void, reason: string): void {
  playSfx('blockInvalid');
  set({ status: 'failed', failReason: reason });
}

export const useUnblockStore = create<UnblockState>()(
  persist(
    (set, get) => ({
      unlocked: 1,
      best: {},
      stars: {},
      completed: {},
      achievements: {},
      noHintWins: 0,
      perfectWins: 0,
      challengeWins: {},
      daily: {},

      level: null,
      board: null,
      history: [],
      moves: 0,
      hintsLeft: FREE_HINTS,
      hintsUsed: 0,
      hint: null,
      hintTimer: null,
      mode: 'normal',
      deadline: null,
      remainingSec: null,
      status: 'playing',
      escaping: false,
      winInfo: null,
      failReason: null,
      toastAchievements: [],

      isUnlocked: (index) => {
        const { unlocked } = get();
        return index >= 0 && index < unlocked && index < UNBLOCK_LEVELS.length;
      },

      dailySolvedCount: () => Object.keys(get().daily).length,

      startLevel: (index, mode = 'normal') => {
        const level = getUnblockLevel(index);
        if (!level) return;
        if (mode === 'normal' && !get().isUnlocked(index)) return;

        const { hintTimer } = get();
        if (hintTimer) window.clearTimeout(hintTimer);

        const board = parseBoard(level.grid);
        const deadline =
          mode === 'timed' ? Date.now() + level.timeLimitSec * 1000 : null;

        set({
          level,
          board,
          history: [],
          moves: 0,
          hintsLeft: FREE_HINTS,
          hintsUsed: 0,
          hint: null,
          hintTimer: null,
          mode,
          deadline,
          remainingSec: mode === 'timed' ? level.timeLimitSec : null,
          status: 'playing',
          escaping: false,
          winInfo: null,
          failReason: null,
        });
      },

      startDaily: () => {
        const level = getDailyPuzzle();
        const { hintTimer } = get();
        if (hintTimer) window.clearTimeout(hintTimer);
        set({
          level,
          board: parseBoard(level.grid),
          history: [],
          moves: 0,
          hintsLeft: FREE_HINTS,
          hintsUsed: 0,
          hint: null,
          hintTimer: null,
          mode: 'daily',
          deadline: null,
          remainingSec: null,
          status: 'playing',
          escaping: false,
          winInfo: null,
          failReason: null,
        });
      },

      move: (id, delta) => {
        const cur = get();
        if (cur.status !== 'playing' || !cur.board || !cur.level || delta === 0) {
          return false;
        }

        const next = applyMove(cur.board, { id, delta });
        if (!next) {
          playSfx('blockInvalid');
          return false;
        }

        playSfx('blockSlide');
        cur.clearHint();

        const moves = cur.moves + 1;
        const history = [...cur.history, cloneBoard(cur.board)];

        set({ board: next, history, moves });

        if (isSolved(next)) {
          // Challenge fail checks after move count for perfect/limited happen on win path
          if (cur.mode === 'perfect' && moves > cur.level.minMoves) {
            fail(set, 'تجاوزت الحد الأدنى من الحركات');
            return true;
          }
          if (cur.mode === 'limited' && moves > cur.level.moveLimit) {
            fail(set, 'نفدت الحركات المسموحة');
            return true;
          }
          playSfx('escape');
          applyWin(get, set);
          return true;
        }

        if (cur.mode === 'limited' && moves >= cur.level.moveLimit) {
          fail(set, 'نفدت الحركات المسموحة');
        }
        if (cur.mode === 'perfect' && moves >= cur.level.minMoves) {
          // Still playing until solved — if they used all min moves without solving, next move fails via perfect check on win; allow continuing but they'll fail if over
        }

        return true;
      },

      undo: () => {
        const { status, history, board } = get();
        if (status !== 'playing' || !history.length || !board) return;
        get().clearHint();
        const prev = history[history.length - 1]!;
        set({
          history: history.slice(0, -1),
          board: prev,
          moves: Math.max(0, get().moves - 1),
        });
      },

      restart: () => {
        const { level, mode, hintTimer } = get();
        if (!level) return;
        if (hintTimer) window.clearTimeout(hintTimer);
        const deadline =
          mode === 'timed' ? Date.now() + level.timeLimitSec * 1000 : null;
        set({
          board: parseBoard(level.grid),
          history: [],
          moves: 0,
          hintsLeft: FREE_HINTS,
          hintsUsed: 0,
          hint: null,
          hintTimer: null,
          deadline,
          remainingSec: mode === 'timed' ? level.timeLimitSec : null,
          status: 'playing',
          escaping: false,
          winInfo: null,
          failReason: null,
        });
      },

      requestHint: () => {
        const { board, status, hintsLeft, hintTimer } = get();
        if (!board || status !== 'playing' || hintsLeft <= 0) return;
        const h = solveHint(board);
        if (!h) return;
        if (hintTimer) window.clearTimeout(hintTimer);
        const timer = window.setTimeout(() => {
          set({ hint: null, hintTimer: null });
        }, HINT_MS);
        set({
          hint: h,
          hintsLeft: hintsLeft - 1,
          hintsUsed: get().hintsUsed + 1,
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
        noHintWins: state.noHintWins,
        perfectWins: state.perfectWins,
        challengeWins: state.challengeWins,
        daily: state.daily,
      }),
    },
  ),
);
