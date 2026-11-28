import { create } from 'zustand';
import { persist, type PersistStorage, type StorageValue } from 'zustand/middleware';
import { DIR_BITS, DX, DY, LEVELS, MOVE_MS, STORAGE_KEY } from '../constants';
import { generateMaze } from '../maze/generate';
import { pickGoal, shortestPath } from '../maze/pathfinding';
import { rating } from '../maze/rating';
import type {
  Dir,
  GameLevel,
  Point,
  RabbitAnim,
  Screen,
  WinInfo,
} from '../types';

interface ProgressSlice {
  best: Record<string, number>;
  stars: Record<string, number>;
  totalSteps: number;
  unlocked: number;
}

interface GameState extends ProgressSlice {
  screen: Screen;
  level: GameLevel | null;
  pos: Point;
  history: Point[];
  steps: number;
  moving: boolean;
  won: boolean;
  winInfo: WinInfo | null;
  anim: RabbitAnim;
  animateMove: boolean;

  setScreen: (screen: Screen) => void;
  startLevel: (index: number) => void;
  playFromMenu: () => void;
  tryMove: (dir: Dir) => void;
  undo: () => void;
  restart: () => void;
  hideWin: () => void;
  nextLevel: () => void;
  goLevels: () => void;
}

/** Keep legacy flat JSON shape for adventureMaze.v1 */
const flatProgressStorage: PersistStorage<ProgressSlice> = {
  getItem: (name) => {
    try {
      const raw = localStorage.getItem(name);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as StorageValue<ProgressSlice> | ProgressSlice;
      if (parsed && typeof parsed === 'object' && 'state' in parsed) {
        return parsed as StorageValue<ProgressSlice>;
      }
      const flat = parsed as ProgressSlice;
      return {
        state: {
          best: flat.best || {},
          stars: flat.stars || {},
          totalSteps: Number(flat.totalSteps) || 0,
          unlocked: Math.max(1, Number(flat.unlocked) || 1),
        },
        version: 0,
      };
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, JSON.stringify(value.state));
    } catch {
      /* ignore quota / private mode */
    }
  },
  removeItem: (name) => {
    localStorage.removeItem(name);
  },
};

function buildLevelData(index: number): GameLevel {
  const cfg = LEVELS[index]!;
  const maze = generateMaze(cfg.cols, cfg.rows, cfg.seed, cfg.loopFactor);
  const start = { x: 0, y: 0 };
  const goal = pickGoal(maze, start);
  const optimal = shortestPath(maze, start, goal);
  return { levelIndex: index, maze, start, goal, optimal };
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      screen: 'menu',
      best: {},
      stars: {},
      totalSteps: 0,
      unlocked: 1,
      level: null,
      pos: { x: 0, y: 0 },
      history: [],
      steps: 0,
      moving: false,
      won: false,
      winInfo: null,
      anim: 'idle',
      animateMove: false,

      setScreen: (screen) => set({ screen }),

      startLevel: (index) => {
        const data = buildLevelData(index);
        set({
          screen: 'game',
          level: data,
          pos: { ...data.start },
          history: [],
          steps: 0,
          moving: false,
          won: false,
          winInfo: null,
          anim: 'idle',
          animateMove: false,
        });
      },

      playFromMenu: () => {
        const { unlocked, best, startLevel } = get();
        let start = Math.min(unlocked - 1, LEVELS.length - 1);
        for (let i = 0; i < unlocked; i++) {
          if (best[String(i)] == null) {
            start = i;
            break;
          }
        }
        startLevel(start);
      },

      tryMove: (dir) => {
        const state = get();
        if (state.won || state.moving || !state.level) return;
        if (!DIR_BITS[dir]) return;

        const { level, pos } = state;
        const walls = level.maze.cells[pos.y]![pos.x]!;

        // حركة غير صالحة: اصطدام لطيف دون زيادة الخطوات
        if (walls & DIR_BITS[dir]) {
          set({ anim: 'idle' });
          requestAnimationFrame(() => set({ anim: 'bump' }));
          setTimeout(() => set({ anim: 'idle' }), 300);
          return;
        }

        const nx = pos.x + DX[dir];
        const ny = pos.y + DY[dir];
        if (nx < 0 || ny < 0 || nx >= level.maze.cols || ny >= level.maze.rows) {
          set({ anim: 'idle' });
          requestAnimationFrame(() => set({ anim: 'bump' }));
          setTimeout(() => set({ anim: 'idle' }), 300);
          return;
        }

        const nextPos = { x: nx, y: ny };
        const nextSteps = state.steps + 1;

        set({
          history: [...state.history, pos],
          pos: nextPos,
          steps: nextSteps,
          moving: true,
          animateMove: true,
          anim: 'idle',
        });
        requestAnimationFrame(() => set({ anim: 'hop' }));
        setTimeout(() => set({ anim: 'idle' }), MOVE_MS);

        setTimeout(() => {
          set({ moving: false });
          const current = get().level;
          if (!current) return;
          if (nextPos.x !== current.goal.x || nextPos.y !== current.goal.y) return;

          /**
           * فحص الفوز: عندما يصل الأرنب إلى خلية الجزرة
           * نحسب النجوم، نحفظ أفضل نتيجة، ونفتح المرحلة التالية.
           */
          const result = rating(nextSteps, current.optimal);
          const key = String(current.levelIndex);
          const prev = get();
          const nextBest = { ...prev.best };
          const nextStars = { ...prev.stars };
          if (nextBest[key] == null || nextSteps < nextBest[key]!) {
            nextBest[key] = nextSteps;
          }
          if ((nextStars[key] || 0) < result.stars) {
            nextStars[key] = result.stars;
          }
          let unlocked = prev.unlocked;
          if (unlocked < current.levelIndex + 2) {
            unlocked = Math.min(LEVELS.length, current.levelIndex + 2);
          }

          set({
            won: true,
            best: nextBest,
            stars: nextStars,
            totalSteps: prev.totalSteps + nextSteps,
            unlocked,
            winInfo: {
              stars: result.stars,
              label: result.label,
              steps: nextSteps,
              optimal: current.optimal,
            },
          });
        }, MOVE_MS);
      },

      undo: () => {
        const { won, moving, history, steps } = get();
        if (won || moving || !history.length) return;
        const prev = history[history.length - 1]!;
        set({
          history: history.slice(0, -1),
          pos: prev,
          steps: Math.max(0, steps - 1),
          animateMove: true,
        });
      },

      restart: () => {
        const { level } = get();
        if (!level) return;
        set({
          pos: { ...level.start },
          history: [],
          steps: 0,
          moving: false,
          won: false,
          winInfo: null,
          anim: 'idle',
          animateMove: false,
        });
      },

      hideWin: () => set({ winInfo: null }),

      nextLevel: () => {
        const { level, startLevel, hideWin } = get();
        hideWin();
        if (level && level.levelIndex < LEVELS.length - 1) {
          startLevel(level.levelIndex + 1);
        }
      },

      goLevels: () => {
        set({ winInfo: null, screen: 'levels' });
      },
    }),
    {
      name: STORAGE_KEY,
      storage: flatProgressStorage,
      partialize: (state) => ({
        best: state.best,
        stars: state.stars,
        totalSteps: state.totalSteps,
        unlocked: state.unlocked,
      }),
    },
  ),
);
