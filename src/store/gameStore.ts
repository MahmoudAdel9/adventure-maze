import { create } from 'zustand';
import { persist, type PersistStorage, type StorageValue } from 'zustand/middleware';
import { playEvents, setSfxEnabled } from '../audio/sfx';
import {
  BONUS_UNLOCK_GOLDEN,
  HINT_MS,
  LEVELS,
  MAIN_LEVEL_COUNT,
  MOVE_MS,
  STORAGE_KEY,
  STORAGE_KEY_V1,
} from '../constants';
import { hintCells } from '../engine/solver';
import { step } from '../engine/step';
import { buildLevel } from '../maze/buildLevel';
import { rating } from '../maze/rating';
import type {
  Action,
  Dir,
  GameEvent,
  GameLevel,
  Point,
  RabbitAnim,
  Snapshot,
  WinInfo,
} from '../types';
import { cloneSnap } from '../types';

interface ProgressSlice {
  best: Record<string, number>;
  ratingStars: Record<string, number>;
  starsCollected: Record<string, number>;
  golden: Record<string, boolean>;
  totalSteps: number;
  unlocked: number;
  bonusUnlocked: boolean;
  settings: { sfx: boolean };
}

interface GameState extends ProgressSlice {
  level: GameLevel | null;
  snap: Snapshot | null;
  history: Snapshot[];
  moving: boolean;
  won: boolean;
  winInfo: WinInfo | null;
  anim: RabbitAnim;
  facing: Dir;
  animateMove: boolean;
  animPath: Point[];
  hintPath: Point[];
  hintsUsed: number;
  hintTimer: number | null;

  startLevel: (index: number) => void;
  tryAction: (action: Action) => void;
  tryMove: (dir: Dir) => void;
  wait: () => void;
  undo: () => void;
  restart: () => void;
  hideWin: () => void;
  showHint: () => void;
  clearHint: () => void;
  toggleSfx: () => void;
  isLevelUnlocked: (index: number) => boolean;
  goldenCount: () => number;
}

function loadV1Migration(): Partial<ProgressSlice> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_V1);
    if (!raw) return null;
    const flat = JSON.parse(raw) as {
      best?: Record<string, number>;
      stars?: Record<string, number>;
      totalSteps?: number;
      unlocked?: number;
    };
    return {
      best: flat.best || {},
      ratingStars: flat.stars || {},
      starsCollected: {},
      golden: {},
      totalSteps: Number(flat.totalSteps) || 0,
      unlocked: Math.max(1, Number(flat.unlocked) || 1),
      bonusUnlocked: false,
      settings: { sfx: true },
    };
  } catch {
    return null;
  }
}

const progressStorage: PersistStorage<ProgressSlice> = {
  getItem: (name) => {
    try {
      const raw = localStorage.getItem(name);
      if (!raw) {
        const migrated = loadV1Migration();
        if (!migrated) return null;
        return { state: migrated as ProgressSlice, version: 0 };
      }
      const parsed = JSON.parse(raw) as StorageValue<ProgressSlice> | ProgressSlice;
      if (parsed && typeof parsed === 'object' && 'state' in parsed) {
        return parsed as StorageValue<ProgressSlice>;
      }
      const flat = parsed as ProgressSlice;
      return { state: flat, version: 0 };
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

function animFromEvents(events: GameEvent[]): RabbitAnim {
  if (events.includes('win')) return 'victory';
  if (events.includes('teleport')) return 'teleportOut';
  if (events.includes('collect-star') || events.includes('collect-key') || events.includes('golden')) {
    return 'collect';
  }
  if (events.includes('fall')) return 'fall';
  if (events.includes('slide')) return 'slide';
  if (events.includes('bump') || events.includes('blocked-obstacle')) return 'bump';
  if (events.includes('step') || events.includes('wait')) return 'hop';
  return 'idle';
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      best: {},
      ratingStars: {},
      starsCollected: {},
      golden: {},
      totalSteps: 0,
      unlocked: 1,
      bonusUnlocked: false,
      settings: { sfx: true },

      level: null,
      snap: null,
      history: [],
      moving: false,
      won: false,
      winInfo: null,
      anim: 'idle',
      facing: 'E',
      animateMove: false,
      animPath: [],
      hintPath: [],
      hintsUsed: 0,
      hintTimer: null,

      isLevelUnlocked: (index) => {
        const { unlocked, bonusUnlocked } = get();
        const cfg = LEVELS[index];
        if (!cfg) return false;
        if (cfg.bonus) return bonusUnlocked;
        return index < unlocked;
      },

      goldenCount: () => {
        const { golden } = get();
        return Object.values(golden).filter(Boolean).length;
      },

      startLevel: (index) => {
        const data = buildLevel(index);
        const { hintTimer } = get();
        if (hintTimer) window.clearTimeout(hintTimer);
        set({
          level: data,
          snap: cloneSnap(data.initial),
          history: [],
          moving: false,
          won: false,
          winInfo: null,
          anim: 'idle',
          facing: 'E',
          animateMove: false,
          animPath: [],
          hintPath: [],
          hintsUsed: 0,
          hintTimer: null,
        });
      },

      tryMove: (dir) => get().tryAction(dir),

      wait: () => get().tryAction('wait'),

      tryAction: (action) => {
        const state = get();
        if (state.won || state.moving || !state.level || !state.snap) return;

        const { snap: next, events, path } = step(state.level, state.snap, action);

        if (events.includes('bump') || events.includes('blocked-obstacle')) {
          playEvents(events);
          set({ anim: 'idle' });
          requestAnimationFrame(() => set({ anim: 'bump' }));
          setTimeout(() => set({ anim: 'idle' }), 300);
          return;
        }

        playEvents(events);
        const facing = action === 'wait' ? state.facing : (action as Dir);
        const anim = animFromEvents(events);

        state.clearHint();

        const history = [...state.history, cloneSnap(state.snap)];
        const moveDelay = Math.max(MOVE_MS, (path.length - 1) * MOVE_MS);

        set({
          history,
          snap: next,
          facing,
          moving: true,
          animateMove: true,
          animPath: path,
          anim: 'idle',
        });
        requestAnimationFrame(() => set({ anim }));

        setTimeout(() => {
          const cur = get();
          if (!cur.level || !cur.snap) return;

          // Teleport in animation
          if (events.includes('teleport')) {
            set({ anim: 'teleportIn' });
            setTimeout(() => set({ anim: 'idle' }), 200);
          } else if (anim !== 'victory') {
            set({ anim: 'idle' });
          }

          set({ moving: false });

          if (events.includes('win')) {
            const level = cur.level;
            const snap = cur.snap;
            const result = rating(
              snap.moves,
              snap.collectedStars,
              level.optimalBySubset,
              level.optimal,
            );
            const key = String(level.levelIndex);
            const prevBest = cur.best[key];
            const prevRating = cur.ratingStars[key] || 0;
            const prevStarsMask = cur.starsCollected[key] || 0;

            const best = { ...cur.best };
            if (prevBest == null || snap.moves < prevBest) best[key] = snap.moves;

            const ratingStars = { ...cur.ratingStars };
            if (result.stars > prevRating) ratingStars[key] = result.stars;

            const starsCollected = { ...cur.starsCollected };
            starsCollected[key] = prevStarsMask | snap.collectedStars;

            const golden = { ...cur.golden };
            if (snap.golden) golden[key] = true;

            let unlocked = cur.unlocked;
            if (!level.bonus && level.levelIndex + 1 >= unlocked) {
              unlocked = Math.min(MAIN_LEVEL_COUNT, level.levelIndex + 2);
            }

            const goldenCount = Object.values(golden).filter(Boolean).length;
            const bonusUnlocked =
              cur.bonusUnlocked || goldenCount >= BONUS_UNLOCK_GOLDEN;

            set({
              won: true,
              anim: 'victory',
              best,
              ratingStars,
              starsCollected,
              golden,
              unlocked,
              bonusUnlocked,
              totalSteps: cur.totalSteps + snap.moves,
              winInfo: {
                stars: result.stars,
                label: result.label,
                steps: snap.moves,
                optimal: level.optimalBySubset[snap.collectedStars & 7] ?? level.optimal,
                collectedStars: snap.collectedStars,
                golden: snap.golden,
                hintsUsed: cur.hintsUsed,
              },
            });
          }
        }, moveDelay);
      },

      undo: () => {
        const { won, moving, history, snap } = get();
        if (won || moving || !history.length || !snap) return;
        const prev = history[history.length - 1]!;
        get().clearHint();
        set({
          history: history.slice(0, -1),
          snap: prev,
          facing: prev.facing,
          animateMove: true,
          animPath: [snap.pos, prev.pos],
          anim: 'idle',
        });
      },

      restart: () => {
        const { level, hintTimer } = get();
        if (!level) return;
        if (hintTimer) window.clearTimeout(hintTimer);
        set({
          snap: cloneSnap(level.initial),
          history: [],
          moving: false,
          won: false,
          winInfo: null,
          anim: 'idle',
          facing: 'E',
          animateMove: false,
          animPath: [],
          hintPath: [],
          hintsUsed: 0,
          hintTimer: null,
        });
      },

      hideWin: () => set({ winInfo: null }),

      showHint: () => {
        const { level, snap, won, moving, hintTimer } = get();
        if (!level || !snap || won || moving) return;
        const cells = hintCells(level, snap, 3);
        if (hintTimer) window.clearTimeout(hintTimer);
        const timer = window.setTimeout(() => {
          set({ hintPath: [], hintTimer: null });
        }, HINT_MS);
        set({
          hintPath: cells,
          hintsUsed: get().hintsUsed + 1,
          hintTimer: timer,
        });
      },

      clearHint: () => {
        const { hintTimer } = get();
        if (hintTimer) window.clearTimeout(hintTimer);
        set({ hintPath: [], hintTimer: null });
      },

      toggleSfx: () => {
        const next = !get().settings.sfx;
        setSfxEnabled(next);
        set({ settings: { sfx: next } });
      },
    }),
    {
      name: STORAGE_KEY,
      storage: progressStorage,
      partialize: (state) => ({
        best: state.best,
        ratingStars: state.ratingStars,
        starsCollected: state.starsCollected,
        golden: state.golden,
        totalSteps: state.totalSteps,
        unlocked: state.unlocked,
        bonusUnlocked: state.bonusUnlocked,
        settings: state.settings,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.settings) setSfxEnabled(state.settings.sfx);
      },
    },
  ),
);
