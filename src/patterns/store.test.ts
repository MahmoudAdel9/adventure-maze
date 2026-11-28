import { beforeEach, describe, expect, it } from 'vitest';
import { itemKey } from './engine';
import { usePatternStore } from './store';

describe('pattern store', () => {
  beforeEach(() => {
    usePatternStore.setState({
      unlocked: 3,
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
    });
  });

  it('starts a level and builds choices', () => {
    usePatternStore.getState().startLevel(0);
    const s = usePatternStore.getState();
    expect(s.puzzle?.index).toBe(0);
    expect(s.choices.length).toBeGreaterThanOrEqual(3);
    expect(s.status).toBe('playing');
  });

  it('allows retry after wrong answer in normal mode', () => {
    usePatternStore.getState().startLevel(0);
    const s0 = usePatternStore.getState();
    const wrong = s0.choices.find((c) => itemKey(c) !== itemKey(s0.puzzle!.answer));
    expect(wrong).toBeTruthy();
    usePatternStore.getState().selectAnswer(wrong!);
    const s1 = usePatternStore.getState();
    expect(s1.status).toBe('playing');
    expect(s1.mistakes).toBe(1);
    expect(s1.wrongPicks).toContain(itemKey(wrong!));
  });

  it('solves and unlocks next level', () => {
    usePatternStore.getState().startLevel(0);
    const answer = usePatternStore.getState().puzzle!.answer;
    usePatternStore.getState().selectAnswer(answer);
    const s = usePatternStore.getState();
    expect(s.status).toBe('solved');
    expect(s.winInfo?.stars).toBeGreaterThanOrEqual(1);
    expect(s.unlocked).toBeGreaterThanOrEqual(2);
    expect(s.completed['0']).toBe(true);
  });

  it('restart restores original puzzle sequence with reshuffled choices', () => {
    usePatternStore.getState().startLevel(0);
    const seq = usePatternStore.getState().puzzle!.sequence;
    const answer = usePatternStore.getState().puzzle!.answer;
    // pick wrong then restart
    const wrong = usePatternStore
      .getState()
      .choices.find((c) => itemKey(c) !== itemKey(answer))!;
    usePatternStore.getState().selectAnswer(wrong);
    usePatternStore.getState().restart();
    const s = usePatternStore.getState();
    expect(s.mistakes).toBe(0);
    expect(s.wrongPicks).toEqual([]);
    expect(s.puzzle!.sequence).toEqual(seq);
    expect(s.status).toBe('playing');
  });

  it('perfect challenge fails on first mistake', () => {
    usePatternStore.getState().startChallenge('perfect');
    const s0 = usePatternStore.getState();
    expect(s0.mode).toBe('perfect');
    expect(s0.session?.queue.length).toBe(8);
    const wrong = s0.choices.find((c) => itemKey(c) !== itemKey(s0.puzzle!.answer))!;
    usePatternStore.getState().selectAnswer(wrong);
    const s1 = usePatternStore.getState();
    expect(s1.status).toBe('failed');
    expect(s1.failReason).toBeTruthy();
  });
});
