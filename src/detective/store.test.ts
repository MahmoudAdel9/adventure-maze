import { beforeEach, describe, expect, it } from 'vitest';
import { DETECTIVE_CASES } from './cases';
import { useDetectiveStore } from './store';

describe('useDetectiveStore', () => {
  beforeEach(() => {
    useDetectiveStore.setState({
      unlocked: 1,
      completed: {},
      stars: {},
      best: {},
      discoveredProgress: {},
      hintsUsedProgress: {},
      achievements: {},
      categoriesCompleted: {},
      noHintWins: 0,
      perfectWins: 0,
      allCluesCases: 0,
      noHintStreak: 0,
      bestNoHintStreak: 0,
      challengeBest: {},
      challengeWins: {},
      daily: {},
      totalSolved: 0,
      tutorialDone: true,
      seenCategoryTips: {},
      current: null,
      play: null,
      status: 'playing',
      winInfo: null,
      failReason: null,
      session: null,
      deductionOpen: false,
      notebookOpen: false,
      tutorialStep: -1,
    });
  });

  it('starts the first unlocked case', () => {
    useDetectiveStore.getState().startCase(0);
    const s = useDetectiveStore.getState();
    expect(s.current?.id).toBe(DETECTIVE_CASES[0]!.id);
    expect(s.status).toBe('playing');
    expect(s.play?.phase).toBe('investigate');
  });

  it('blocks locked cases', () => {
    useDetectiveStore.getState().startCase(5);
    expect(useDetectiveStore.getState().current).toBeNull();
  });

  it('restart restores original state', () => {
    useDetectiveStore.getState().startCase(0);
    const c = useDetectiveStore.getState().current!;
    const card = c.hotspots.find((h) => h.revealsClueId);
    if (card) useDetectiveStore.getState().openCard(card.id);
    expect(useDetectiveStore.getState().play!.actions).toBeGreaterThan(0);
    useDetectiveStore.getState().restart();
    expect(useDetectiveStore.getState().play!.actions).toBe(0);
    expect(useDetectiveStore.getState().play!.examinedHotspots).toEqual([]);
    expect(useDetectiveStore.getState().hintsUsed).toBe(0);
  });

  it('answer then proof wins and unlocks next', () => {
    useDetectiveStore.getState().startCase(0);
    const c = useDetectiveStore.getState().current!;
    const play = useDetectiveStore.getState().play!;
    useDetectiveStore.setState({
      play: {
        ...play,
        discovered: [...new Set([...play.discovered, ...c.keyClueIds, ...c.clues.map((x) => x.id)])],
        stageDone: true,
        phase: 'investigate',
      },
    });
    useDetectiveStore.getState().openSolve();
    expect(useDetectiveStore.getState().play!.phase).toBe('answer');
    useDetectiveStore.getState().submitAnswer(c.deduction.answerId);
    expect(useDetectiveStore.getState().play!.phase).toBe('proof');
    useDetectiveStore.getState().submitProof(c.deduction.proofClueIds[0]!);
    const s = useDetectiveStore.getState();
    expect(s.status).toBe('solved');
    expect(s.unlocked).toBeGreaterThanOrEqual(2);
    expect(s.completed['0']).toBe(true);
  });

  it('wrong proof does not end the case', () => {
    useDetectiveStore.getState().startCase(0);
    const c = useDetectiveStore.getState().current!;
    const play = useDetectiveStore.getState().play!;
    useDetectiveStore.setState({
      play: {
        ...play,
        discovered: [...c.clues.map((x) => x.id)],
        stageDone: true,
        phase: 'proof',
        chosenAnswerId: c.deduction.answerId,
      },
    });
    const wrong = c.clues.find((x) => !c.deduction.proofClueIds.includes(x.id))!;
    useDetectiveStore.getState().submitProof(wrong.id);
    expect(useDetectiveStore.getState().status).toBe('playing');
    expect(useDetectiveStore.getState().play!.mistakes).toBeGreaterThan(0);
  });

  it('perfect mode fails on wrong answer', () => {
    useDetectiveStore.getState().startChallenge('perfect');
    const c = useDetectiveStore.getState().current!;
    const wrong = c.deduction.options.find((o) => o.id !== c.deduction.answerId)!;
    useDetectiveStore.setState({
      play: {
        ...useDetectiveStore.getState().play!,
        stageDone: true,
        discovered: [...c.keyClueIds],
        phase: 'answer',
      },
      deductionOpen: true,
    });
    useDetectiveStore.getState().submitAnswer(wrong.id);
    expect(useDetectiveStore.getState().status).toBe('failed');
  });

  it('persists tutorialDone', () => {
    useDetectiveStore.getState().completeTutorial();
    expect(useDetectiveStore.getState().tutorialDone).toBe(true);
  });
});
