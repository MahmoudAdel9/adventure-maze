import { beforeEach, describe, expect, it } from 'vitest';
import { checkAchievements, type ProgressSnapshot } from './achievements';
import { isSolved } from './engine';
import { WATER_SORT_LEVELS } from './levels';
import { useWaterSortStore } from './store';

function resetStore(): void {
  useWaterSortStore.setState({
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
    hintsLeft: 3,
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
  });
}

describe('useWaterSortStore', () => {
  beforeEach(resetStore);

  it('starts the first unlocked level', () => {
    useWaterSortStore.getState().startLevel(0);
    const s = useWaterSortStore.getState();
    expect(s.level?.id).toBe(WATER_SORT_LEVELS[0]!.id);
    expect(s.status).toBe('playing');
    expect(s.moves).toBe(0);
  });

  it('blocks locked levels', () => {
    useWaterSortStore.getState().startLevel(5);
    expect(useWaterSortStore.getState().level).toBeNull();
  });

  it('invalid taps do not increase moves', () => {
    useWaterSortStore.getState().startLevel(0);
    const emptyIdx = useWaterSortStore
      .getState()
      .puzzle!.bottles.findIndex((b) => b.length === 0);
    useWaterSortStore.getState().tapBottle(emptyIdx);
    expect(useWaterSortStore.getState().moves).toBe(0);
    expect(useWaterSortStore.getState().selected).toBeNull();
  });

  it('pour + finishPour counts a move and undo restores bottles', () => {
    useWaterSortStore.getState().startLevel(0);
    const before = useWaterSortStore.getState().puzzle!.bottles.map((b) => b.slice());

    // Find a valid pour
    const puzzle = useWaterSortStore.getState().puzzle!;
    let from = -1;
    let to = -1;
    outer: for (let i = 0; i < puzzle.bottles.length; i++) {
      for (let j = 0; j < puzzle.bottles.length; j++) {
        if (i === j) continue;
        useWaterSortStore.setState({ selected: null, pendingPour: null });
        useWaterSortStore.getState().tapBottle(i);
        if (useWaterSortStore.getState().selected !== i) continue;
        useWaterSortStore.getState().tapBottle(j);
        if (useWaterSortStore.getState().pendingPour) {
          from = i;
          to = j;
          break outer;
        }
      }
    }
    expect(from).toBeGreaterThanOrEqual(0);
    expect(to).toBeGreaterThanOrEqual(0);

    useWaterSortStore.getState().finishPour();
    expect(useWaterSortStore.getState().moves).toBe(1);
    expect(useWaterSortStore.getState().history).toHaveLength(1);

    useWaterSortStore.getState().undo();
    expect(useWaterSortStore.getState().moves).toBe(0);
    expect(useWaterSortStore.getState().puzzle!.bottles).toEqual(before);
  });

  it('blocks input during pendingPour', () => {
    useWaterSortStore.getState().startLevel(0);
    useWaterSortStore.setState({
      pendingPour: { from: 0, to: 1, color: 0, count: 1 },
      selected: null,
    });
    const moves = useWaterSortStore.getState().moves;
    useWaterSortStore.getState().tapBottle(0);
    expect(useWaterSortStore.getState().selected).toBeNull();
    expect(useWaterSortStore.getState().moves).toBe(moves);
  });

  it('extra bottle survives undo of a pour', () => {
    useWaterSortStore.getState().startLevel(0);
    const n = useWaterSortStore.getState().puzzle!.bottles.length;
    useWaterSortStore.getState().addExtraBottle();
    expect(useWaterSortStore.getState().puzzle!.bottles).toHaveLength(n + 1);
    expect(useWaterSortStore.getState().extraUsed).toBe(1);

    // Make a pour into the new empty bottle
    const puzzle = useWaterSortStore.getState().puzzle!;
    const empty = puzzle.bottles.length - 1;
    const src = puzzle.bottles.findIndex(
      (b) => b.length > 0 && !b.every((c) => c === b[0] && b.length === puzzle.capacity),
    );
    expect(src).toBeGreaterThanOrEqual(0);
    useWaterSortStore.getState().tapBottle(src);
    useWaterSortStore.getState().tapBottle(empty);
    expect(useWaterSortStore.getState().pendingPour).not.toBeNull();
    useWaterSortStore.getState().finishPour();
    useWaterSortStore.getState().undo();
    expect(useWaterSortStore.getState().puzzle!.bottles).toHaveLength(n + 1);
  });

  it('restart restores original bottles and counters', () => {
    useWaterSortStore.getState().startLevel(0);
    const original = useWaterSortStore.getState().puzzle!.bottles.map((b) => b.slice());
    useWaterSortStore.setState({ moves: 5, hintsUsed: 2 });
    useWaterSortStore.getState().restart();
    expect(useWaterSortStore.getState().moves).toBe(0);
    expect(useWaterSortStore.getState().hintsUsed).toBe(0);
    expect(useWaterSortStore.getState().puzzle!.bottles).toEqual(original);
  });
});

describe('water sort achievements', () => {
  it('unlocks first-win and perfect', () => {
    const progress: ProgressSnapshot = {
      completed: { '0': true },
      stars: { '0': 3 },
      best: { '0': 3 },
      noHintWins: 1,
      noUndoWins: 1,
      noExtraWins: 1,
      perfectWins: 1,
      challengeWins: {},
      dailySolved: 0,
      achievements: {},
    };
    const newly = checkAchievements(progress, {
      levelIndex: 0,
      difficulty: 'beginner',
      moves: 3,
      minMoves: 3,
      stars: 3,
      hintsUsed: 0,
      undosUsed: 0,
      extraUsed: 0,
      mode: 'normal',
    });
    expect(newly).toContain('first-win');
    expect(newly).toContain('perfect-once');
  });
});

describe('water sort level zero solvability smoke', () => {
  it('level 0 is not already solved', () => {
    const lvl = WATER_SORT_LEVELS[0]!;
    expect(
      isSolved({
        capacity: lvl.capacity,
        bottles: lvl.bottles.map((b) => b.slice()),
      }),
    ).toBe(false);
  });
});
