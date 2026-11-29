import { beforeEach, describe, expect, it } from 'vitest';
import { useBoxPusherStore } from './store';

describe('boxpusher store', () => {
  beforeEach(() => {
    useBoxPusherStore.setState({
      unlocked: 5,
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
      status: 'playing',
      winInfo: null,
      failReason: null,
    });
    useBoxPusherStore.getState().startLevel(0);
  });

  it('starts level 0 with zero counters', () => {
    const s = useBoxPusherStore.getState();
    expect(s.snap?.moves).toBe(0);
    expect(s.snap?.pushes).toBe(0);
    expect(s.history).toHaveLength(0);
  });

  it('tryMove then finishAnim updates snap and history', () => {
    const store = useBoxPusherStore.getState();
    store.tryMove('S');
    expect(useBoxPusherStore.getState().pending).not.toBeNull();
    useBoxPusherStore.getState().finishAnim();
    const after = useBoxPusherStore.getState();
    expect(after.snap?.moves).toBe(1);
    expect(after.history).toHaveLength(1);
    expect(after.status).toBe('won');
  });

  it('undo restores previous snapshot', () => {
    // Use a longer level
    useBoxPusherStore.getState().startLevel(1);
    useBoxPusherStore.getState().tryMove('S');
    useBoxPusherStore.getState().finishAnim();
    const mid = useBoxPusherStore.getState().snap!;
    expect(mid.moves).toBe(1);
    useBoxPusherStore.getState().undo();
    const back = useBoxPusherStore.getState();
    expect(back.snap?.moves).toBe(0);
    expect(back.history).toHaveLength(0);
  });

  it('restart resets the board', () => {
    useBoxPusherStore.getState().startLevel(1);
    useBoxPusherStore.getState().tryMove('S');
    useBoxPusherStore.getState().finishAnim();
    useBoxPusherStore.getState().restart();
    const s = useBoxPusherStore.getState();
    expect(s.snap?.moves).toBe(0);
    expect(s.history).toHaveLength(0);
    expect(s.status).toBe('playing');
  });

  it('invalid move does not change counters', () => {
    useBoxPusherStore.getState().tryMove('N');
    const s = useBoxPusherStore.getState();
    expect(s.pending).toBeNull();
    expect(s.snap?.moves).toBe(0);
  });
});
