import { create } from 'zustand';
import { persist, type PersistStorage, type StorageValue } from 'zustand/middleware';
import { playSfx } from '../audio/sfx';
import {
  achievementById,
  checkAchievements,
  computeCategoriesCompleted,
  type LastWinContext,
  type ProgressSnapshot,
} from './achievements';
import {
  CATEGORY_TIPS,
  DETECTIVE_CASES,
  getDetectiveCase,
  getRiddleCases,
  isRiddleCase,
  MARATHON_CASES,
  nextRiddleUnlockCount,
  riddlePosition,
} from './cases';
import { getDailyCase, getDailyDateKey } from './daily';
import {
  allKeyCluesFound,
  canOpenSolve,
  createPlayState,
  dismissReveal,
  examine,
  findTap,
  keyCluesFound,
  minRequiredActions,
  type PlayState,
  spotTap,
  submitAnswer as engineSubmitAnswer,
  submitProof as engineSubmitProof,
  talkTo,
} from './engine';
import { stars as rateStars } from './rating';
import type {
  Case,
  Category,
  ChallengeMode,
  GameStatus,
  LevelBest,
  SessionState,
  WinResult,
} from './types';

const STORAGE_KEY = 'detectiveKids.v2';
const LEGACY_KEY = 'detectiveKids.v1';

interface ProgressSlice {
  unlocked: number;
  completed: Record<string, boolean>;
  stars: Record<string, number>;
  best: Record<string, LevelBest>;
  discoveredProgress: Record<string, string[]>;
  hintsUsedProgress: Record<string, number>;
  achievements: Record<string, boolean>;
  categoriesCompleted: ReturnType<typeof computeCategoriesCompleted>;
  noHintWins: number;
  perfectWins: number;
  allCluesCases: number;
  noHintStreak: number;
  bestNoHintStreak: number;
  challengeBest: Partial<Record<ChallengeMode, number>>;
  challengeWins: Partial<Record<ChallengeMode, number>>;
  daily: Record<string, { stars: number; mistakes: number }>;
  totalSolved: number;
  tutorialDone: boolean;
  seenCategoryTips: Partial<Record<Category, boolean>>;
}

interface SessionSlice {
  current: Case | null;
  play: PlayState | null;
  hintsUsed: number;
  hintStage: number;
  hintText: string | null;
  hintFocusId: string | null;
  owlMessage: string | null;
  feedback: string | null;
  startedAt: number | null;
  elapsedSec: number;
  mode: ChallengeMode;
  status: GameStatus;
  winInfo: WinResult | null;
  failReason: string | null;
  session: SessionState | null;
  toastAchievements: string[];
  notebookOpen: boolean;
  deductionOpen: boolean;
  tutorialStep: number;
  shake: boolean;
}

interface DetectiveState extends ProgressSlice, SessionSlice {
  isUnlocked: (index: number) => boolean;
  startCase: (index: number) => void;
  startDaily: () => void;
  startChallenge: (mode: 'timed' | 'perfect' | 'limited' | 'quick') => void;
  startMarathon: () => void;
  openCard: (cardId: string) => void;
  tapSpot: (id: string) => void;
  requestHint: () => void;
  openSolve: () => void;
  submitAnswer: (optionId: string) => void;
  submitProof: (clueId: string) => void;
  dismissReveal: () => void;
  restart: () => void;
  nextInSession: () => void;
  tickTimer: () => void;
  hideWin: () => void;
  hideFail: () => void;
  clearToasts: () => void;
  clearFeedback: () => void;
  setNotebookOpen: (v: boolean) => void;
  setDeductionOpen: (v: boolean) => void;
  completeTutorial: () => void;
  advanceTutorial: () => void;
  replayTutorial: () => void;
  dailySolvedCount: () => number;
  keyProgress: () => { found: number; total: number };
}

function migrateFromV1(): Partial<ProgressSlice> | null {
  try {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ProgressSlice>;
    return {
      unlocked: parsed.unlocked ?? 1,
      completed: parsed.completed ?? {},
      stars: parsed.stars ?? {},
      best: parsed.best ?? {},
      achievements: parsed.achievements ?? {},
      categoriesCompleted: parsed.categoriesCompleted ?? {},
      noHintWins: parsed.noHintWins ?? 0,
      perfectWins: parsed.perfectWins ?? 0,
      allCluesCases: parsed.allCluesCases ?? 0,
      noHintStreak: parsed.noHintStreak ?? 0,
      bestNoHintStreak: parsed.bestNoHintStreak ?? 0,
      challengeBest: parsed.challengeBest ?? {},
      challengeWins: parsed.challengeWins ?? {},
      daily: parsed.daily ?? {},
      totalSolved: parsed.totalSolved ?? 0,
      tutorialDone: false,
      seenCategoryTips: {},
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
        const legacy = migrateFromV1();
        if (legacy) return { state: legacy as ProgressSlice, version: 0 };
        return null;
      }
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
    perfectWins: s.perfectWins,
    allCluesCases: s.allCluesCases,
    noHintStreak: s.noHintStreak,
    bestNoHintStreak: s.bestNoHintStreak,
    challengeWins: s.challengeWins,
    dailySolved: Object.keys(s.daily).length,
    achievements: s.achievements,
  };
}

function beginCase(
  c: Case,
  mode: ChallengeMode,
  session: SessionState | null,
  get: () => DetectiveState,
  set: (p: Partial<DetectiveState>) => void,
): void {
  const tipSeen = get().seenCategoryTips[c.category];
  const showTip = !tipSeen;
  const seenCategoryTips = showTip
    ? { ...get().seenCategoryTips, [c.category]: true }
    : get().seenCategoryTips;

  const owlMessage = showTip
    ? CATEGORY_TIPS[c.category]
    : get().tutorialDone
      ? 'اقرأ التهمة، ثم اسمع المتهمين'
      : 'مرحباً! اقرأ التهمة أولاً، ثم اسمع المتهمين';

  set({
    current: c,
    play: createPlayState(c),
    hintsUsed: 0,
    hintStage: 0,
    hintText: null,
    hintFocusId: null,
    owlMessage,
    feedback: null,
    startedAt: Date.now(),
    elapsedSec: 0,
    mode,
    status: 'playing',
    winInfo: null,
    failReason: null,
    session,
    notebookOpen: false,
    deductionOpen: false,
    tutorialStep: get().tutorialDone || c.index !== 0 ? -1 : 0,
    shake: false,
    seenCategoryTips,
  });
}

function foundAllClues(c: Case, play: PlayState): boolean {
  const required = c.clues.filter((x) => !x.misleading).map((x) => x.id);
  return required.every((id) => play.discovered.includes(id));
}

function applyWin(get: () => DetectiveState, set: (p: Partial<DetectiveState>) => void): void {
  const cur = get();
  if (!cur.current || !cur.play) return;

  const elapsedSec = cur.startedAt
    ? Math.max(0, Math.round((Date.now() - cur.startedAt) / 1000))
    : cur.elapsedSec;
  const rating = rateStars(
    {
      mistakes: cur.play.mistakes,
      hintsUsed: cur.hintsUsed,
      actions: cur.play.actions,
      elapsedSec,
      mode: cur.mode,
    },
    cur.current.thresholds,
  );

  const key =
    cur.mode === 'daily'
      ? cur.current.id
      : cur.mode === 'normal'
        ? String(cur.current.index)
        : null;

  const best = { ...cur.best };
  const starsMap = { ...cur.stars };
  const completed = { ...cur.completed };
  const discoveredProgress = { ...cur.discoveredProgress };
  const hintsUsedProgress = { ...cur.hintsUsedProgress };

  if (key && cur.mode === 'normal' && cur.current.index >= 0) {
    const prev = best[key];
    if (
      !prev ||
      cur.play.mistakes < prev.mistakes ||
      (cur.play.mistakes === prev.mistakes && cur.hintsUsed < prev.hints)
    ) {
      best[key] = {
        mistakes: cur.play.mistakes,
        hints: cur.hintsUsed,
        actions: cur.play.actions,
        seconds: elapsedSec,
      };
    }
    const prevStars = starsMap[key] || 0;
    if (rating.stars > prevStars) starsMap[key] = rating.stars;
    completed[key] = true;
    discoveredProgress[key] = cur.play.discovered;
    hintsUsedProgress[key] = cur.hintsUsed;
  }

  let unlocked = cur.unlocked;
  if (cur.mode === 'normal' && cur.current.index >= 0 && isRiddleCase(cur.current)) {
    unlocked = nextRiddleUnlockCount(cur.current.index, cur.unlocked);
  }

  let noHintWins = cur.noHintWins;
  let noHintStreak = cur.noHintStreak;
  let bestNoHintStreak = cur.bestNoHintStreak;
  if (cur.hintsUsed === 0) {
    noHintWins += 1;
    noHintStreak += 1;
    bestNoHintStreak = Math.max(bestNoHintStreak, noHintStreak);
  } else {
    noHintStreak = 0;
  }

  let perfectWins = cur.perfectWins;
  if (cur.play.mistakes === 0 && cur.hintsUsed === 0) perfectWins += 1;

  let allCluesCases = cur.allCluesCases;
  const allFound = foundAllClues(cur.current, cur.play);
  if (allFound) allCluesCases += 1;

  const daily = { ...cur.daily };
  if (cur.mode === 'daily') {
    const dk = getDailyDateKey();
    const prev = daily[dk];
    if (!prev || rating.stars > prev.stars || cur.play.mistakes < prev.mistakes) {
      daily[dk] = { stars: rating.stars, mistakes: cur.play.mistakes };
    }
  }

  const categoriesCompleted = computeCategoriesCompleted(completed);

  const lastWin: LastWinContext = {
    levelIndex: cur.current.index,
    category: cur.current.category,
    difficulty: cur.current.difficulty,
    mistakes: cur.play.mistakes,
    hintsUsed: cur.hintsUsed,
    actions: cur.play.actions,
    stars: rating.stars,
    mode: cur.mode,
    foundAllClues: allFound,
  };

  const draft: ProgressSlice = {
    unlocked,
    completed,
    stars: starsMap,
    best,
    discoveredProgress,
    hintsUsedProgress,
    achievements: { ...cur.achievements },
    categoriesCompleted,
    noHintWins,
    perfectWins,
    allCluesCases,
    noHintStreak,
    bestNoHintStreak,
    challengeBest: { ...cur.challengeBest },
    challengeWins: { ...cur.challengeWins },
    daily,
    totalSolved: cur.totalSolved + 1,
    tutorialDone: cur.tutorialDone || cur.current.index === 0,
    seenCategoryTips: cur.seenCategoryTips,
  };

  const newly = checkAchievements(snapshot(draft), lastWin);
  for (const id of newly) draft.achievements[id] = true;
  if (newly.length) playSfx('achievement');

  playSfx('deductionCorrect');
  playSfx('caseSolved');

  const winInfo: WinResult = {
    stars: rating.stars,
    label: rating.label,
    mistakes: cur.play.mistakes,
    hintsUsed: cur.hintsUsed,
    actions: cur.play.actions,
    elapsedSec,
    mode: cur.mode,
    explanation: cur.current.explanation,
    newAchievements: newly,
  };

  if (cur.session && cur.mode !== 'daily' && cur.mode !== 'normal') {
    set({
      ...draft,
      status: 'solved',
      elapsedSec,
      winInfo,
      session: { ...cur.session, score: cur.session.score + 1 },
      deductionOpen: false,
      owlMessage: 'أحسنت! حُلّت القضية!',
      toastAchievements: newly.map((id) => achievementById(id)?.title || id),
    });
    return;
  }

  set({
    ...draft,
    status: 'solved',
    elapsedSec,
    winInfo,
    deductionOpen: false,
    owlMessage: 'أحسنت! حُلّت القضية!',
    toastAchievements: newly.map((id) => achievementById(id)?.title || id),
  });
}

function failSession(
  get: () => DetectiveState,
  set: (p: Partial<DetectiveState>) => void,
  reason: string,
): void {
  const cur = get();
  playSfx('deductionWrong');
  const challengeBest = { ...cur.challengeBest };
  if (cur.session) {
    const mode = cur.session.mode;
    const score = cur.session.score;
    if (score > (challengeBest[mode] ?? 0)) challengeBest[mode] = score;
  }
  set({ status: 'failed', failReason: reason, challengeBest });
}

function pickChallengeCase(mode: ChallengeMode, n: number): Case[] {
  const pool = getRiddleCases();
  const mid = pool.filter((c) => c.difficulty === 'medium' || c.difficulty === 'easy');
  const src = mid.length >= n ? mid : pool;
  const shuffled = [...src].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n).map((c, i) => ({ ...c, index: -1, id: `${mode}-${c.id}-${i}` }));
}

export const useDetectiveStore = create<DetectiveState>()(
  persist(
    (set, get) => ({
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
      tutorialDone: false,
      seenCategoryTips: {},

      current: null,
      play: null,
      hintsUsed: 0,
      hintStage: 0,
      hintText: null,
      hintFocusId: null,
      owlMessage: null,
      feedback: null,
      startedAt: null,
      elapsedSec: 0,
      mode: 'normal',
      status: 'playing',
      winInfo: null,
      failReason: null,
      session: null,
      toastAchievements: [],
      notebookOpen: false,
      deductionOpen: false,
      tutorialStep: -1,
      shake: false,

      isUnlocked: (index) => {
        const { unlocked } = get();
        const c = DETECTIVE_CASES[index];
        if (!c || !isRiddleCase(c)) return false;
        const pos = riddlePosition(index);
        return pos >= 0 && pos < unlocked;
      },

      dailySolvedCount: () => Object.keys(get().daily).length,

      keyProgress: () => {
        const { current, play } = get();
        if (!current || !play) return { found: 0, total: 0 };
        return { found: keyCluesFound(current, play), total: current.keyClueIds.length };
      },

      startCase: (index) => {
        const c = getDetectiveCase(index);
        if (!c || !get().isUnlocked(index)) return;
        beginCase(c, 'normal', null, get, set);
      },

      startDaily: () => beginCase(getDailyCase(), 'daily', null, get, set),

      startChallenge: (mode) => {
        const count = mode === 'timed' ? 5 : 1;
        const queue = pickChallengeCase(mode, count);
        const first = queue[0];
        if (!first) return;
        const examLimit = mode === 'limited' ? minRequiredActions(first) + 1 : null;
        const session: SessionState = {
          mode,
          queue,
          index: 0,
          score: 0,
          deadline: mode === 'timed' ? Date.now() + 180_000 : null,
          remainingSec: mode === 'timed' ? 180 : null,
          hintsDisabled: mode === 'perfect',
          examLimit,
          examsLeft: examLimit,
        };
        beginCase(first, mode, session, get, set);
      },

      startMarathon: () => {
        const queue = MARATHON_CASES.map((c) => ({ ...c }));
        beginCase(queue[0]!, 'marathon', {
          mode: 'marathon',
          queue,
          index: 0,
          score: 0,
          deadline: null,
          remainingSec: null,
          hintsDisabled: false,
          examLimit: null,
          examsLeft: null,
        }, get, set);
      },

      openCard: (cardId) => {
        const cur = get();
        if (cur.status !== 'playing' || !cur.current || !cur.play) return;
        if (cur.play.phase !== 'investigate') return;

        if (cur.session?.examsLeft != null && cur.session.examsLeft <= 0) {
          set({ feedback: 'انتهت فحوصاتك!', owlMessage: 'خلصت الفحوصات — حاول تحل!' });
          return;
        }

        const isChar = cur.current.characters.some((ch) => ch.id === cardId);
        const result = isChar
          ? talkTo(cur.current, cur.play, cardId)
          : cur.current.stage?.kind === 'find' && !cur.play.stageDone
            ? (() => {
                const fr = findTap(cur.current!, cur.play!, cardId);
                if (fr.ok && fr.found) {
                  return {
                    ok: true as const,
                    clueId: cur.current!.hotspots.find((h) => h.id === cardId)?.revealsClueId,
                    decoy: false,
                    already: fr.already,
                    state: fr.state,
                  };
                }
                if (fr.ok && !fr.found) {
                  return examine(cur.current!, cur.play!, cardId);
                }
                return examine(cur.current!, cur.play!, cardId);
              })()
            : examine(cur.current, cur.play, cardId);

        if (!result.ok) {
          set({ feedback: result.reason ?? 'لا يمكن الفتح', owlMessage: result.reason ?? null });
          return;
        }
        if (result.already && !result.clueId) {
          set({ feedback: 'فتحت هذا من قبل' });
          return;
        }

        let session = cur.session;
        if (session?.examsLeft != null && !result.already) {
          session = { ...session, examsLeft: session.examsLeft - 1 };
        }

        if (result.decoy) {
          playSfx('examine');
          set({
            play: result.state,
            session,
            feedback: 'لا شيء مهم هنا',
            owlMessage: 'جرّب كرتاً آخر!',
            hintFocusId: null,
            tutorialStep: cur.tutorialStep === 1 ? 2 : cur.tutorialStep,
          });
          return;
        }

        playSfx(result.already ? 'examine' : 'clueFound');
        const ready = allKeyCluesFound(cur.current, result.state) && result.state.stageDone;
        set({
          play: result.state,
          session,
          feedback: result.already ? 'قرأت هذا من قبل' : 'دليل جديد!',
          owlMessage: ready
            ? 'ممتاز! لديك الأدلة المهمة — اضغط حل القضية'
            : result.already
              ? null
              : 'أحسنت! اقرأ الدليل جيداً',
          hintFocusId: null,
          tutorialStep: cur.tutorialStep === 1 ? 2 : cur.tutorialStep,
        });
      },

      tapSpot: (id) => {
        const cur = get();
        if (cur.status !== 'playing' || !cur.current || !cur.play) return;
        const result = spotTap(cur.current, cur.play, id);
        if (!result.ok || result.already) return;
        if (result.found) {
          playSfx('clueFound');
          if (result.stageDone) playSfx('evidenceUnlock');
          set({
            play: result.state,
            feedback: result.stageDone ? 'أحسنت! اكتملت الفروقات' : 'وجدت فرقاً!',
            owlMessage: result.stageDone
              ? 'ممتاز! الآن اقرأ الأدلة واختر الحل'
              : 'استمر — ابحث عن فرق آخر',
          });
        } else {
          playSfx('examine');
          set({
            play: result.state,
            feedback: result.freeMiss ? 'ليس فرقاً — حاول مجدداً' : 'ليس فرقاً',
            shake: !result.freeMiss,
            owlMessage: 'قارن الصورتين بهدوء',
          });
          if (!result.freeMiss) setTimeout(() => set({ shake: false }), 400);
        }
      },

      requestHint: () => {
        const cur = get();
        if (!cur.current || cur.status !== 'playing') return;
        if (cur.session?.hintsDisabled) return;
        if (cur.hintStage >= 3) return;
        playSfx('hint');
        const next = cur.hintStage + 1;
        set({
          hintStage: next,
          hintsUsed: cur.hintsUsed + 1,
          hintText: cur.current.hints[next - 1] ?? null,
          hintFocusId: cur.current.hintFocus[next - 1] ?? null,
          owlMessage: cur.current.hints[next - 1] ?? null,
        });
      },

      openSolve: () => {
        const cur = get();
        if (!cur.current || !cur.play || cur.status !== 'playing') return;
        if (!canOpenSolve(cur.current, cur.play)) {
          set({
            owlMessage: 'اجمع كل الأدلة المهمة أولاً!',
            feedback: 'ما زالت أدلة ناقصة',
          });
          return;
        }
        set({
          deductionOpen: true,
          play: { ...cur.play, phase: 'answer', lastRevealedClueId: null },
          owlMessage: 'اختر الإجابة الصحيحة!',
          tutorialStep: cur.tutorialStep === 3 ? 4 : cur.tutorialStep,
        });
      },

      submitAnswer: (optionId) => {
        const cur = get();
        if (!cur.current || !cur.play || cur.status !== 'playing') return;
        const result = engineSubmitAnswer(cur.current, cur.play, optionId);
        if (result.correct) {
          playSfx('clueFound');
          set({
            play: result.state,
            owlMessage: 'صح! الآن اختر الدليل الذي يثبت إجابتك',
            feedback: null,
          });
          return;
        }
        playSfx('deductionWrong');
        set({
          play: result.state,
          owlMessage: result.message ?? 'فكّر مرة أخرى!',
          feedback: result.message ?? null,
          shake: true,
        });
        setTimeout(() => set({ shake: false }), 400);
        if (cur.mode === 'perfect') {
          failSession(get, set, 'أخطأت مرة — انتهت الجولة المثالية');
        }
      },

      submitProof: (clueId) => {
        const cur = get();
        if (!cur.current || !cur.play || cur.status !== 'playing') return;
        const result = engineSubmitProof(cur.current, cur.play, clueId);
        if (result.correct) {
          set({ play: result.state });
          applyWin(get, set);
          return;
        }
        playSfx('deductionWrong');
        set({
          play: result.state,
          owlMessage: result.message ?? 'هذا الدليل لا يكفي',
          feedback: result.message ?? null,
          shake: true,
        });
        setTimeout(() => set({ shake: false }), 400);
        if (cur.mode === 'perfect') {
          failSession(get, set, 'أخطأت مرة — انتهت الجولة المثالية');
        }
      },

      dismissReveal: () => {
        const cur = get();
        if (!cur.play) return;
        const nextStep =
          cur.tutorialStep === 2 ? 3 : cur.tutorialStep;
        set({
          play: dismissReveal(cur.play),
          tutorialStep: nextStep,
          owlMessage:
            nextStep === 3
              ? 'افتح الدفتر لمراجعة الأدلة، أو اجمع الباقي'
              : cur.owlMessage,
        });
      },

      restart: () => {
        const { current, mode, session } = get();
        if (!current) return;
        beginCase(current, mode, session && mode !== 'normal' && mode !== 'daily' ? session : null, get, set);
      },

      nextInSession: () => {
        const cur = get();
        if (!cur.session) return;
        const session = cur.session;
        const nextIdx = session.index + 1;

        if (session.mode === 'timed') {
          if (session.deadline && Date.now() >= session.deadline) {
            const challengeBest = { ...cur.challengeBest };
            const challengeWins = { ...cur.challengeWins };
            const score = session.score;
            if (score > (challengeBest.timed ?? 0)) challengeBest.timed = score;
            if (score >= 3) challengeWins.timed = (challengeWins.timed || 0) + 1;
            set({
              challengeBest,
              challengeWins,
              status: 'failed',
              failReason: `انتهى الوقت! حلّيت ${score}`,
            });
            return;
          }
          if (nextIdx >= session.queue.length) {
            const more = pickChallengeCase('timed', 3);
            const queue = [...session.queue, ...more];
            beginCase(queue[nextIdx]!, 'timed', { ...session, queue, index: nextIdx }, get, set);
            return;
          }
          beginCase(session.queue[nextIdx]!, 'timed', { ...session, index: nextIdx }, get, set);
          return;
        }

        if (nextIdx >= session.queue.length) {
          const challengeBest = { ...cur.challengeBest };
          const challengeWins = { ...cur.challengeWins };
          const score = session.score;
          const mode = session.mode;
          if (score > (challengeBest[mode] ?? 0)) challengeBest[mode] = score;
          challengeWins[mode] = (challengeWins[mode] || 0) + 1;
          const draft = { ...cur, challengeBest, challengeWins };
          const newly = checkAchievements(snapshot(draft));
          for (const id of newly) draft.achievements[id] = true;
          if (newly.length) playSfx('achievement');
          playSfx('caseSolved');
          set({
            challengeBest,
            challengeWins,
            achievements: draft.achievements,
            status: 'solved',
            winInfo: {
              stars: 3,
              label: 'أكملت التحدي!',
              mistakes: 0,
              hintsUsed: 0,
              actions: 0,
              elapsedSec: cur.elapsedSec,
              mode,
              explanation: `أحسنت! أكملت ${score} قضايا.`,
              newAchievements: newly,
            },
            toastAchievements: newly.map((id) => achievementById(id)?.title || id),
            session: { ...session, index: nextIdx },
          });
          return;
        }

        const next = session.queue[nextIdx]!;
        const examLimit =
          session.mode === 'limited' ? minRequiredActions(next) + 1 : session.examLimit;
        beginCase(
          next,
          session.mode,
          { ...session, index: nextIdx, examLimit, examsLeft: examLimit },
          get,
          set,
        );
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
          failSession(get, set, `انتهى الوقت! حلّيت ${session.score}`);
        }
      },

      hideWin: () => set({ winInfo: null }),
      hideFail: () => set({ failReason: null, status: 'playing' }),
      clearToasts: () => set({ toastAchievements: [] }),
      clearFeedback: () => set({ feedback: null }),
      setNotebookOpen: (v) => {
        const cur = get();
        set({
          notebookOpen: v,
          tutorialStep: v && cur.tutorialStep === 3 ? 4 : cur.tutorialStep,
        });
      },
      setDeductionOpen: (v) => set({ deductionOpen: v }),
      completeTutorial: () => set({ tutorialDone: true, tutorialStep: -1 }),
      advanceTutorial: () => {
        const step = get().tutorialStep;
        if (step < 0) return;
        if (step >= 4) {
          set({ tutorialDone: true, tutorialStep: -1 });
          return;
        }
        set({ tutorialStep: step + 1 });
      },
      replayTutorial: () => set({ tutorialDone: false, tutorialStep: 0 }),
    }),
    {
      name: STORAGE_KEY,
      storage: progressStorage,
      partialize: (state) => ({
        unlocked: state.unlocked,
        completed: state.completed,
        stars: state.stars,
        best: state.best,
        discoveredProgress: state.discoveredProgress,
        hintsUsedProgress: state.hintsUsedProgress,
        achievements: state.achievements,
        categoriesCompleted: state.categoriesCompleted,
        noHintWins: state.noHintWins,
        perfectWins: state.perfectWins,
        allCluesCases: state.allCluesCases,
        noHintStreak: state.noHintStreak,
        bestNoHintStreak: state.bestNoHintStreak,
        challengeBest: state.challengeBest,
        challengeWins: state.challengeWins,
        daily: state.daily,
        totalSolved: state.totalSolved,
        tutorialDone: state.tutorialDone,
        seenCategoryTips: state.seenCategoryTips,
      }),
    },
  ),
);
