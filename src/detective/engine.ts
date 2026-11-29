import { isUniqueSolution, solve } from './logic';
import type { Case, Hotspot, PlayPhase, Stage } from './types';

export interface PlayState {
  discovered: string[];
  examinedHotspots: string[];
  stageFound: string[];
  stageDone: boolean;
  actions: number;
  mistakes: number;
  phase: PlayPhase;
  lastRevealedClueId: string | null;
  /** First wrong spot tap is free. */
  freeSpotMissUsed: boolean;
  chosenAnswerId: string | null;
}

export function createPlayState(c: Case): PlayState {
  return {
    discovered: [...(c.startingClueIds ?? [])],
    examinedHotspots: [],
    stageFound: [],
    stageDone: !c.stage,
    actions: 0,
    mistakes: 0,
    phase: 'investigate',
    lastRevealedClueId: null,
    freeSpotMissUsed: false,
    chosenAnswerId: null,
  };
}

export function discoveredSet(state: PlayState): Set<string> {
  return new Set(state.discovered);
}

export function isHotspotUnlocked(hotspot: Hotspot, discovered: Set<string>): boolean {
  if (!hotspot.requiresClueId) return true;
  return discovered.has(hotspot.requiresClueId);
}

export function getHotspot(c: Case, id: string): Hotspot | undefined {
  return c.hotspots.find((h) => h.id === id);
}

export function keyCluesFound(c: Case, state: PlayState): number {
  return c.keyClueIds.filter((id) => state.discovered.includes(id)).length;
}

export function allKeyCluesFound(c: Case, state: PlayState): boolean {
  return c.keyClueIds.every((id) => state.discovered.includes(id));
}

export function canOpenSolve(c: Case, state: PlayState): boolean {
  return state.stageDone && allKeyCluesFound(c, state);
}

/** All accused characters have been heard. */
export function allSuspectsHeard(c: Case, state: PlayState): boolean {
  if (c.characters.length === 0) return true;
  return c.characters.every((ch) => state.discovered.includes(ch.statementClueId));
}

/**
 * UI step for the fixed accusation flow:
 * 0 التهمة · 1 المتهمون · 2 الأدلة · 3 الحل
 */
export function flowStep(c: Case, state: PlayState): 0 | 1 | 2 | 3 {
  if (state.phase === 'answer' || state.phase === 'proof') return 3;
  if (!allSuspectsHeard(c, state)) return 1;
  return 2;
}

/** Cards shown in the investigation list (hotspots that are not pure scene decoys without labels). */
export interface InvestCard {
  id: string;
  kind: 'hotspot' | 'character';
  emoji: string;
  label: string;
  requiresClueId?: string;
  revealsClueId?: string;
  decoy?: boolean;
  hidden?: boolean;
}

export function getInvestCards(c: Case): InvestCard[] {
  const cards: InvestCard[] = [];
  for (const ch of c.characters) {
    cards.push({
      id: ch.id,
      kind: 'character',
      emoji: ch.emoji,
      label: ch.name,
      revealsClueId: ch.statementClueId,
    });
  }
  for (const h of c.hotspots) {
    cards.push({
      id: h.id,
      kind: 'hotspot',
      emoji: h.emoji,
      label: h.label,
      requiresClueId: h.requiresClueId,
      revealsClueId: h.revealsClueId,
      decoy: h.decoy,
      hidden: h.hidden,
    });
  }
  return cards;
}

export function isCardUnlocked(card: InvestCard, discovered: Set<string>): boolean {
  if (!card.requiresClueId) return true;
  return discovered.has(card.requiresClueId);
}

export interface ExamineResult {
  ok: boolean;
  reason?: string;
  clueId?: string;
  decoy?: boolean;
  already?: boolean;
  state: PlayState;
}

function withReveal(state: PlayState, clueId: string | undefined): PlayState {
  if (!clueId) return state;
  if (state.discovered.includes(clueId)) {
    return { ...state, lastRevealedClueId: clueId };
  }
  return {
    ...state,
    discovered: [...state.discovered, clueId],
    lastRevealedClueId: clueId,
  };
}

export function examine(c: Case, state: PlayState, hotspotId: string): ExamineResult {
  if (state.phase !== 'investigate') {
    return { ok: false, reason: 'اختر الإجابة الآن', state };
  }

  const hotspot = getHotspot(c, hotspotId);
  if (!hotspot) {
    return { ok: false, reason: 'غير موجود', state };
  }

  const discovered = discoveredSet(state);
  if (!isHotspotUnlocked(hotspot, discovered)) {
    return { ok: false, reason: 'تحتاج دليلاً أولاً', state };
  }

  if (state.examinedHotspots.includes(hotspotId)) {
    const clueId = hotspot.revealsClueId;
    if (clueId && state.discovered.includes(clueId)) {
      return {
        ok: true,
        already: true,
        clueId,
        state: { ...state, lastRevealedClueId: clueId },
      };
    }
    return { ok: true, already: true, state };
  }

  const examinedHotspots = [...state.examinedHotspots, hotspotId];
  const actions = state.actions + 1;

  if (hotspot.decoy || !hotspot.revealsClueId) {
    return {
      ok: true,
      decoy: true,
      state: { ...state, examinedHotspots, actions },
    };
  }

  const clueId = hotspot.revealsClueId;
  return {
    ok: true,
    clueId,
    state: withReveal({ ...state, examinedHotspots, actions }, clueId),
  };
}

export function talkTo(c: Case, state: PlayState, characterId: string): ExamineResult {
  if (state.phase !== 'investigate') {
    return { ok: false, reason: 'اختر الإجابة الآن', state };
  }

  const ch = c.characters.find((x) => x.id === characterId);
  if (!ch) return { ok: false, reason: 'غير موجود', state };

  if (state.discovered.includes(ch.statementClueId)) {
    return {
      ok: true,
      already: true,
      clueId: ch.statementClueId,
      state: { ...state, lastRevealedClueId: ch.statementClueId },
    };
  }

  return {
    ok: true,
    clueId: ch.statementClueId,
    state: withReveal({ ...state, actions: state.actions + 1 }, ch.statementClueId),
  };
}

export function dismissReveal(state: PlayState): PlayState {
  return { ...state, lastRevealedClueId: null };
}

export interface StageTapResult {
  ok: boolean;
  found?: boolean;
  already?: boolean;
  stageDone?: boolean;
  unlockedClues?: string[];
  freeMiss?: boolean;
  state: PlayState;
}

function finishStage(state: PlayState, stage: Stage): PlayState {
  let next = { ...state, stageDone: true };
  for (const id of stage.unlocksClueIds) {
    if (!next.discovered.includes(id)) {
      next = {
        ...next,
        discovered: [...next.discovered, id],
        lastRevealedClueId: next.lastRevealedClueId ?? id,
      };
    }
  }
  return next;
}

export function spotTap(c: Case, state: PlayState, itemId: string): StageTapResult {
  const stage = c.stage;
  if (!stage || stage.kind !== 'spot' || state.stageDone || state.phase !== 'investigate') {
    return { ok: false, state };
  }

  if (state.stageFound.includes(itemId)) {
    return { ok: true, already: true, state };
  }

  if (!stage.differenceIds.includes(itemId)) {
    // First wrong tap is free
    if (!state.freeSpotMissUsed) {
      return {
        ok: true,
        found: false,
        freeMiss: true,
        state: {
          ...state,
          freeSpotMissUsed: true,
          actions: state.actions + 1,
        },
      };
    }
    return {
      ok: true,
      found: false,
      state: {
        ...state,
        mistakes: state.mistakes + 1,
        actions: state.actions + 1,
      },
    };
  }

  const stageFound = [...state.stageFound, itemId];
  let next: PlayState = {
    ...state,
    stageFound,
    actions: state.actions + 1,
  };

  const done = stage.differenceIds.every((id) => stageFound.includes(id));
  let unlockedClues: string[] | undefined;
  if (done) {
    unlockedClues = stage.unlocksClueIds.filter((id) => !next.discovered.includes(id));
    next = finishStage(next, stage);
  }

  return { ok: true, found: true, stageDone: done, unlockedClues, state: next };
}

export function findTap(c: Case, state: PlayState, hotspotId: string): StageTapResult {
  const stage = c.stage;
  if (!stage || stage.kind !== 'find' || state.stageDone || state.phase !== 'investigate') {
    return { ok: false, state };
  }

  if (state.stageFound.includes(hotspotId)) {
    return { ok: true, already: true, state };
  }

  if (!stage.targets.includes(hotspotId)) {
    // Non-target taps are free (exploring)
    return {
      ok: true,
      found: false,
      state: { ...state, actions: state.actions + 1 },
    };
  }

  const stageFound = [...state.stageFound, hotspotId];
  let next: PlayState = {
    ...state,
    stageFound,
    examinedHotspots: state.examinedHotspots.includes(hotspotId)
      ? state.examinedHotspots
      : [...state.examinedHotspots, hotspotId],
    actions: state.actions + 1,
  };

  const hotspot = getHotspot(c, hotspotId);
  if (hotspot?.revealsClueId) {
    next = withReveal(next, hotspot.revealsClueId);
  }

  const done = stage.targets.every((id) => stageFound.includes(id));
  let unlockedClues: string[] | undefined;
  if (done) {
    unlockedClues = stage.unlocksClueIds.filter((id) => !next.discovered.includes(id));
    next = finishStage(next, stage);
  }

  return { ok: true, found: true, stageDone: done, unlockedClues, state: next };
}

export interface AnswerResult {
  correct: boolean;
  message?: string;
  state: PlayState;
}

/** Step 1: pick the answer. Correct -> phase becomes proof. */
export function submitAnswer(c: Case, state: PlayState, optionId: string): AnswerResult {
  if (!canOpenSolve(c, state)) {
    return { correct: false, message: 'اجمع الأدلة المهمة أولاً', state };
  }

  if (optionId === c.deduction.answerId) {
    return {
      correct: true,
      state: {
        ...state,
        phase: 'proof',
        chosenAnswerId: optionId,
        lastRevealedClueId: null,
      },
    };
  }

  return {
    correct: false,
    message: 'فكّر مرة أخرى — راجع الأدلة!',
    state: { ...state, mistakes: state.mistakes + 1 },
  };
}

/** Step 2: pick a proving clue. */
export function submitProof(c: Case, state: PlayState, clueId: string): AnswerResult {
  if (state.phase !== 'proof') {
    return { correct: false, message: 'اختر الإجابة أولاً', state };
  }

  if (!state.discovered.includes(clueId)) {
    return { correct: false, message: 'لم تكتشف هذا الدليل بعد', state };
  }

  if (c.deduction.proofClueIds.includes(clueId)) {
    return { correct: true, state };
  }

  return {
    correct: false,
    message: 'هذا الدليل لا يكفي — جرّب دليلاً آخر!',
    state: { ...state, mistakes: state.mistakes + 1 },
  };
}

export function minRequiredActions(c: Case): number {
  let count = c.characters.length;
  count += c.hotspots.filter((h) => h.revealsClueId && !h.decoy).length;
  if (c.stage?.kind === 'spot') count += c.stage.differenceIds.length;
  if (c.stage?.kind === 'find') count += c.stage.targets.length;
  return Math.max(1, count);
}

function clueIds(c: Case): Set<string> {
  return new Set(c.clues.map((x) => x.id));
}

const LATIN = /[A-Za-z]/;

export function simulateFullInvestigation(c: Case): string[] {
  let state = createPlayState(c);
  let changed = true;
  let guard = 0;

  while (changed && guard < 50) {
    changed = false;
    guard += 1;
    const discovered = discoveredSet(state);

    for (const h of c.hotspots) {
      if (state.examinedHotspots.includes(h.id)) continue;
      if (!isHotspotUnlocked(h, discovered)) continue;
      const r = examine(c, state, h.id);
      if (r.ok && !r.already) {
        state = r.state;
        changed = true;
      }
    }

    for (const ch of c.characters) {
      if (state.discovered.includes(ch.statementClueId)) continue;
      const r = talkTo(c, state, ch.id);
      if (r.ok && !r.already) {
        state = r.state;
        changed = true;
      }
    }
  }

  if (c.stage && !state.stageDone) {
    if (c.stage.kind === 'spot') {
      for (const id of c.stage.differenceIds) {
        state = spotTap(c, state, id).state;
      }
    } else {
      for (const id of c.stage.targets) {
        state = findTap(c, state, id).state;
      }
    }
  }

  return state.discovered;
}

export function validateCase(c: Case): string[] {
  const errors: string[] = [];

  if (!c.id) errors.push('missing id');
  if (c.hints.length !== 3) errors.push('need exactly 3 hints');
  if (c.hintFocus.length !== 3) errors.push('need exactly 3 hintFocus entries');
  if (!c.explanation.trim()) errors.push('missing explanation');
  if (!c.scenario.trim()) errors.push('missing scenario');
  if (!c.title.trim()) errors.push('missing title');
  if (!c.keyClueIds.length) errors.push('need keyClueIds');
  if (!c.deduction.proofPrompt.trim()) errors.push('missing proofPrompt');
  if (!c.deduction.proofClueIds.length) errors.push('need proofClueIds');

  const texts = [
    c.title,
    c.scenario,
    c.explanation,
    c.deduction.prompt,
    c.deduction.proofPrompt,
    ...c.hints,
    ...c.clues.map((x) => x.text),
    ...c.deduction.options.map((o) => o.label),
    ...c.hotspots.map((h) => h.label),
    ...c.characters.map((ch) => ch.name),
  ];
  for (const t of texts) {
    if (LATIN.test(t)) {
      errors.push(`latin letters in text: "${t.slice(0, 40)}"`);
      break;
    }
  }

  const clueSet = clueIds(c);
  if (clueSet.size !== c.clues.length) errors.push('duplicate clue ids');

  const hotspotIds = new Set<string>();
  for (const h of c.hotspots) {
    if (hotspotIds.has(h.id)) errors.push(`duplicate hotspot ${h.id}`);
    hotspotIds.add(h.id);
    if (h.revealsClueId && !clueSet.has(h.revealsClueId)) {
      errors.push(`hotspot ${h.id} reveals unknown clue ${h.revealsClueId}`);
    }
    if (h.requiresClueId && !clueSet.has(h.requiresClueId)) {
      errors.push(`hotspot ${h.id} requires unknown clue ${h.requiresClueId}`);
    }
  }

  const charIds = new Set<string>();
  for (const ch of c.characters) {
    if (charIds.has(ch.id)) errors.push(`duplicate character ${ch.id}`);
    charIds.add(ch.id);
    if (!clueSet.has(ch.statementClueId)) {
      errors.push(`character ${ch.id} statement unknown clue`);
    }
    const stmt = c.clues.find((x) => x.id === ch.statementClueId);
    if (stmt && !stmt.text.startsWith(ch.name)) {
      errors.push(`statement ${stmt.id} must start with "${ch.name}"`);
    }
  }

  const optIds = new Set(c.deduction.options.map((o) => o.id));
  if (optIds.size !== c.deduction.options.length) errors.push('duplicate option ids');
  if (!optIds.has(c.deduction.answerId)) errors.push('answerId not in options');

  for (const id of c.keyClueIds) {
    if (!clueSet.has(id)) errors.push(`key clue unknown: ${id}`);
    const clue = c.clues.find((x) => x.id === id);
    if (clue?.misleading) errors.push(`misleading clue ${id} cannot be key`);
  }

  for (const id of c.deduction.proofClueIds) {
    if (!clueSet.has(id)) errors.push(`proof clue unknown: ${id}`);
    if (!c.keyClueIds.includes(id)) errors.push(`proof clue ${id} must be a key clue`);
    const clue = c.clues.find((x) => x.id === id);
    if (clue?.misleading) errors.push(`misleading clue ${id} cannot be proof`);
  }

  for (const id of c.startingClueIds ?? []) {
    if (!clueSet.has(id)) errors.push(`starting clue unknown: ${id}`);
  }

  if (c.stage?.kind === 'spot') {
    for (const id of c.stage.differenceIds) {
      const inLeft = c.stage.left.some((i) => i.id === id);
      const inRight = c.stage.right.some((i) => i.id === id);
      if (!inLeft && !inRight) errors.push(`spot difference ${id} not in scenes`);
    }
    for (const id of c.stage.unlocksClueIds) {
      if (!clueSet.has(id)) errors.push(`spot unlocks unknown clue ${id}`);
    }
  }

  if (c.stage?.kind === 'find') {
    for (const id of c.stage.targets) {
      if (!hotspotIds.has(id)) errors.push(`find target unknown hotspot ${id}`);
    }
    for (const id of c.stage.unlocksClueIds) {
      if (!clueSet.has(id)) errors.push(`find unlocks unknown clue ${id}`);
    }
  }

  const discovered = new Set(simulateFullInvestigation(c));
  for (const id of c.keyClueIds) {
    if (!discovered.has(id)) errors.push(`key clue ${id} is unreachable`);
  }
  for (const id of c.deduction.proofClueIds) {
    if (!discovered.has(id)) errors.push(`proof clue ${id} is unreachable`);
  }

  if (c.logic) {
    if (!isUniqueSolution(c.logic)) {
      errors.push(
        `logic not unique: got [${solve(c.logic).join(',')}], expected ${c.logic.answerId}`,
      );
    }
    if (c.logic.answerId !== c.deduction.answerId) {
      errors.push('logic.answerId != deduction.answerId');
    }
  }

  return errors;
}
