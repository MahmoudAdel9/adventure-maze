import { create } from 'zustand';
import { persist, type PersistStorage, type StorageValue } from 'zustand/middleware';
import { playSfx } from '@/audio/sfx';
import {
  achievementById,
  checkAchievements,
  levelMechanic,
  type LastWinContext,
  type ProgressSnapshot,
} from './achievements';
import { getDailyDateKey, getDailyPuzzle } from './daily';
import { isSolved, move, sequenceViolation } from './engine';
import { BOX_LEVELS, cloneLevelStart, getBoxLevel } from './levels';
import { rateStars } from './rating';
import { nextHint } from './solver';
import type {
  BoxLevel,
  ChallengeMode,
  Dir,
  GameStatus,
  HintInfo,
  MoveResult,
  Snapshot,
  WinResult,
} from './types';
import { cloneSnap } from './types';

const STORAGE_KEY = 'boxPusher.v1';
const FREE_HINTS = 3;
const HINT_MS = 3500;

interface ProgressSlice {
  unlocked: number;
  bestMoves: Record<string, number>;
  bestPushes: Record<string, number>;
  stars: Record<string, number>;
  completed: Record<string, boolean>;
  achievements: Record<string, boolean>;
  totalHintsUsed: number;
  noHintWins: number;
  noUndoWins: number;
  perfectWins: number;
  minPushWins: number;
  noRestartStreak: number;
  mechanicWins: Record<string, boolean>;
  challengeWins: Partial<Record<ChallengeMode, number>>;
  daily: Record<string, { moves: number; pushes: number; stars: number }>;
}

interface SessionSlice {
  level: BoxLevel | null;
  snap: Snapshot | null;
  history: Snapshot[];
  animating: boolean;
  pending: MoveResult | null;
  hintsLeft: number;
  hintsUsed: number;
  undosUsed: number;
  restartsUsed: number;
  hint: HintInfo | null;
  hintTimer: number | null;
  mode: ChallengeMode;
  deadline: number | null;
  remainingSec: number | null;
  status: GameStatus;
  winInfo: WinResult | null;
  failReason: string | null;
  shake: { x: number; y: number } | null;
  placedFlash: number[];
  toastAchievements: string[];
}

interface BoxPusherState extends ProgressSlice, SessionSlice {
  isUnlocked: (index: number) => boolean;
  startLevel: (index: number, mode?: ChallengeMode) => void;
  startDaily: () => void;
  tryMove: (dir: Dir) => void;
  finishAnim: () => void;
  undo: () => void;
  restart: () => void;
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
    bestMoves: s.bestMoves,
    bestPushes: s.bestPushes,
    noHintWins: s.noHintWins,
    noUndoWins: s.noUndoWins,
    perfectWins: s.perfectWins,
    minPushWins: s.minPushWins,
    noRestartStreak: s.noRestartStreak,
    mechanicWins: s.mechanicWins,
    challengeWins: s.challengeWins,
    dailySolved: Object.keys(s.daily).length,
    achievements: s.achievements,
  };
}

function playMoveSfx(events: string[]): void {
  if (events.includes('allTargets') || events.includes('win')) {
    playSfx('allTargets');
    return;
  }
  if (events.includes('boxOnTarget')) {
    playSfx('boxOnTarget');
    return;
  }
  if (events.includes('push')) {
    playSfx('boxPush');
    return;
  }
  if (events.includes('teleport')) {
    playSfx('teleport');
    return;
  }
  if (events.includes('switch')) {
    playSfx('switch');
    return;
  }
  if (events.includes('key')) {
    playSfx('key');
    return;
  }
  if (events.includes('unlock')) {
    playSfx('unlock');
    return;
  }
  if (events.includes('slide')) {
    playSfx('slide');
    return;
  }
  if (events.includes('fall')) {
    playSfx('fall');
    return;
  }
  playSfx('boxStep');
}

function applyWin(get: () => BoxPusherState, set: (p: Partial<BoxPusherState>) => void): void {
  const cur = get();
  if (!cur.level || !cur.snap) return;

  const rating = rateStars(cur.snap.moves, cur.snap.pushes, cur.level.thresholds, {
    hintsUsed: cur.hintsUsed,
  });
  const key = cur.mode === 'daily' ? cur.level.id : String(cur.level.index);

  const bestMoves = { ...cur.bestMoves };
  const bestPushes = { ...cur.bestPushes };
  if (cur.mode !== 'daily') {
    const prevM = bestMoves[key];
    if (prevM == null || cur.snap.moves < prevM) bestMoves[key] = cur.snap.moves;
    const prevP = bestPushes[key];
    if (prevP == null || cur.snap.pushes < prevP) bestPushes[key] = cur.snap.pushes;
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
    unlocked = Math.max(unlocked, Math.min(BOX_LEVELS.length, cur.level.index + 2));
  }

  let noHintWins = cur.noHintWins;
  if (cur.hintsUsed === 0) noHintWins += 1;

  let noUndoWins = cur.noUndoWins;
  if (cur.undosUsed === 0) noUndoWins += 1;

  let perfectWins = cur.perfectWins;
  if (cur.snap.moves <= cur.level.minMoves) perfectWins += 1;

  let minPushWins = cur.minPushWins;
  if (cur.snap.pushes <= cur.level.minPushes) minPushWins += 1;

  let noRestartStreak = cur.noRestartStreak;
  if (cur.restartsUsed === 0) noRestartStreak += 1;
  else noRestartStreak = 0;

  const mechanicWins = { ...cur.mechanicWins };
  const mech = levelMechanic(cur.level.index);
  if (mech) mechanicWins[mech] = true;

  const challengeWins = { ...cur.challengeWins };
  if (cur.mode !== 'normal') {
    challengeWins[cur.mode] = (challengeWins[cur.mode] || 0) + 1;
  }

  const daily = { ...cur.daily };
  if (cur.mode === 'daily') {
    const dk = getDailyDateKey();
    const prev = daily[dk];
    if (!prev || cur.snap.moves < prev.moves) {
      daily[dk] = {
        moves: cur.snap.moves,
        pushes: cur.snap.pushes,
        stars: rating.stars,
      };
    }
  }

  const lastWin: LastWinContext = {
    levelIndex: cur.level.index,
    difficulty: cur.level.difficulty,
    moves: cur.snap.moves,
    pushes: cur.snap.pushes,
    minMoves: cur.level.minMoves,
    minPushes: cur.level.minPushes,
    stars: rating.stars,
    hintsUsed: cur.hintsUsed,
    undosUsed: cur.undosUsed,
    restartsUsed: cur.restartsUsed,
    mode: cur.mode,
    mechanic: mech,
  };

  const draft: ProgressSlice = {
    unlocked,
    bestMoves,
    bestPushes,
    stars: starsMap,
    completed,
    achievements: { ...cur.achievements },
    totalHintsUsed: cur.totalHintsUsed,
    noHintWins,
    noUndoWins,
    perfectWins,
    minPushWins,
    noRestartStreak,
    mechanicWins,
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
    pending: null,
    animating: false,
    winInfo: {
      stars: rating.stars,
      label: rating.label,
      moves: cur.snap.moves,
      pushes: cur.snap.pushes,
      optimalMoves: cur.level.minMoves,
      optimalPushes: cur.level.minPushes,
      hintsUsed: cur.hintsUsed,
      mode: cur.mode,
      newAchievements: newly,
    },
    toastAchievements: newly.map((id) => achievementById(id)?.title || id),
  });
}

function fail(set: (p: Partial<BoxPusherState>) => void, reason: string): void {
  playSfx('boxBlocked');
  set({ status: 'failed', failReason: reason, pending: null, animating: false });
}

function clearSessionTimers(get: () => BoxPusherState): void {
  const { hintTimer } = get();
  if (hintTimer) window.clearTimeout(hintTimer);
}

export const useBoxPusherStore = create<BoxPusherState>()(
  persist(
    (set, get) => ({
      unlocked: 1,
      bestMoves: {},
      bestPushes: {},
      stars: {},
      completed: {},
      achievements: {},
      totalHintsUsed: 0,
      noHintWins: 0,
      noUndoWins: 0,
      perfectWins: 0,
      minPushWins: 0,
      noRestartStreak: 0,
      mechanicWins: {},
      challengeWins: {},
      daily: {},

      level: null,
      snap: null,
      history: [],
      animating: false,
      pending: null,
      hintsLeft: FREE_HINTS,
      hintsUsed: 0,
      undosUsed: 0,
      restartsUsed: 0,
      hint: null,
      hintTimer: null,
      mode: 'normal',
      deadline: null,
      remainingSec: null,
      status: 'playing',
      winInfo: null,
      failReason: null,
      shake: null,
      placedFlash: [],
      toastAchievements: [],

      isUnlocked: (index) => {
        const { unlocked } = get();
        return index >= 0 && index < unlocked && index < BOX_LEVELS.length;
      },

      dailySolvedCount: () => Object.keys(get().daily).length,

      startLevel: (index, mode = 'normal') => {
        const level = getBoxLevel(index);
        if (!level) return;
        if (mode === 'normal' && !get().isUnlocked(index)) return;

        clearSessionTimers(get);
        const deadline =
          mode === 'timed' ? Date.now() + level.timeLimitSec * 1000 : null;

        set({
          level,
          snap: cloneLevelStart(level),
          history: [],
          animating: false,
          pending: null,
          hintsLeft: FREE_HINTS,
          hintsUsed: 0,
          undosUsed: 0,
          restartsUsed: 0,
          hint: null,
          hintTimer: null,
          mode,
          deadline,
          remainingSec: mode === 'timed' ? level.timeLimitSec : null,
          status: 'playing',
          winInfo: null,
          failReason: null,
          shake: null,
          placedFlash: [],
        });
      },

      startDaily: () => {
        const level = getDailyPuzzle();
        clearSessionTimers(get);
        set({
          level,
          snap: cloneSnap(level.start),
          history: [],
          animating: false,
          pending: null,
          hintsLeft: FREE_HINTS,
          hintsUsed: 0,
          undosUsed: 0,
          restartsUsed: 0,
          hint: null,
          hintTimer: null,
          mode: 'daily',
          deadline: null,
          remainingSec: null,
          status: 'playing',
          winInfo: null,
          failReason: null,
          shake: null,
          placedFlash: [],
        });
      },

      tryMove: (dir) => {
        const cur = get();
        if (
          cur.status !== 'playing' ||
          !cur.level ||
          !cur.snap ||
          cur.animating ||
          cur.pending
        ) {
          return;
        }

        const result = move(cur.level.grid, cur.snap, dir);
        if (!result) {
          playSfx('boxBlocked');
          // Shake nearest box in that direction if any
          const nx = cur.snap.player.x + (dir === 'E' ? 1 : dir === 'W' ? -1 : 0);
          const ny = cur.snap.player.y + (dir === 'S' ? 1 : dir === 'N' ? -1 : 0);
          const box = cur.snap.boxes.find((b) => b.x === nx && b.y === ny);
          set({ shake: box ? { x: box.x, y: box.y } : { x: nx, y: ny } });
          return;
        }

        cur.clearHint();
        playMoveSfx(result.events);

        const flash: number[] = [];
        if (result.pushedBox !== undefined) {
          const beforeOn = cur.level.grid.targets.some(
            (t) =>
              t.x === cur.snap!.boxes[result.pushedBox!]!.x &&
              t.y === cur.snap!.boxes[result.pushedBox!]!.y,
          );
          const afterOn = cur.level.grid.targets.some(
            (t) =>
              t.x === result.snap.boxes[result.pushedBox!]!.x &&
              t.y === result.snap.boxes[result.pushedBox!]!.y,
          );
          if (!beforeOn && afterOn) flash.push(result.pushedBox);
        }

        set({
          history: [...cur.history, cloneSnap(cur.snap)],
          pending: result,
          animating: true,
          placedFlash: flash,
          shake: null,
        });
      },

      finishAnim: () => {
        const cur = get();
        if (!cur.pending || !cur.level) {
          set({ animating: false, pending: null });
          return;
        }
        if (cur.status !== 'playing') {
          set({ animating: false, pending: null });
          return;
        }

        const snap = cur.pending.snap;
        set({
          snap,
          pending: null,
          animating: false,
        });

        if (cur.mode === 'sequence' && sequenceViolation(cur.level.grid, snap)) {
          fail(set, 'الصناديق لازم تتحط بالترتيب!');
          return;
        }

        if (isSolved(cur.level.grid, snap)) {
          if (cur.mode === 'perfect' && snap.moves > cur.level.thresholds.moves.three) {
            fail(set, 'عدت عدد الحركات للحل المثالي');
            return;
          }
          if (cur.mode === 'limited' && snap.pushes > cur.level.pushLimit) {
            fail(set, 'الزقّات خلصت');
            return;
          }
          applyWin(get, set);
          return;
        }

        if (cur.mode === 'limited' && snap.pushes >= cur.level.pushLimit) {
          fail(set, 'الزقّات خلصت');
        }
      },

      undo: () => {
        const cur = get();
        if (
          cur.status !== 'playing' ||
          !cur.history.length ||
          cur.animating ||
          cur.pending ||
          cur.mode === 'noUndo'
        ) {
          return;
        }
        cur.clearHint();
        const prev = cur.history[cur.history.length - 1]!;
        set({
          history: cur.history.slice(0, -1),
          snap: prev,
          undosUsed: cur.undosUsed + 1,
          placedFlash: [],
        });
      },

      restart: () => {
        const { level, mode } = get();
        if (!level) return;
        clearSessionTimers(get);
        const deadline =
          mode === 'timed' ? Date.now() + level.timeLimitSec * 1000 : null;
        set({
          snap: cloneLevelStart(level),
          history: [],
          animating: false,
          pending: null,
          hintsLeft: FREE_HINTS,
          hintsUsed: 0,
          undosUsed: 0,
          restartsUsed: get().restartsUsed + 1,
          hint: null,
          hintTimer: null,
          deadline,
          remainingSec: mode === 'timed' ? level.timeLimitSec : null,
          status: 'playing',
          winInfo: null,
          failReason: null,
          shake: null,
          placedFlash: [],
        });
        // Breaking a no-restart streak
        if (get().noRestartStreak > 0) set({ noRestartStreak: 0 });
      },

      requestHint: () => {
        const { level, snap, status, hintsLeft, hintTimer, animating, pending } =
          get();
        if (!level || !snap || status !== 'playing' || hintsLeft <= 0 || animating || pending) {
          return;
        }
        const h = nextHint(level.grid, snap);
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
        if (remaining <= 0) fail(set, 'الوقت خلص');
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
        bestMoves: state.bestMoves,
        bestPushes: state.bestPushes,
        stars: state.stars,
        completed: state.completed,
        achievements: state.achievements,
        totalHintsUsed: state.totalHintsUsed,
        noHintWins: state.noHintWins,
        noUndoWins: state.noUndoWins,
        perfectWins: state.perfectWins,
        minPushWins: state.minPushWins,
        noRestartStreak: state.noRestartStreak,
        mechanicWins: state.mechanicWins,
        challengeWins: state.challengeWins,
        daily: state.daily,
      }),
    },
  ),
);
