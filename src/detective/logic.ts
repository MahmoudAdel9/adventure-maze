import type { ChainLogic, FilterLogic, LogicSpec, TruthLogic } from './types';

function matchesFilter(
  attrs: Record<string, string>,
  clues: FilterLogic['clues'],
): boolean {
  for (const c of clues) {
    const actual = attrs[c.attr];
    if (actual === undefined) return false;
    const eq = actual === c.value;
    if (c.negate ? eq : !eq) return false;
  }
  return true;
}

function solveFilter(spec: FilterLogic): string[] {
  return spec.candidates
    .filter((c) => matchesFilter(c.attrs, spec.clues))
    .map((c) => c.id);
}

function solveTruth(spec: TruthLogic): string[] {
  const valid: string[] = [];

  for (const answer of spec.answers) {
    let truthTellters = 0;
    for (const st of spec.statements) {
      if (st.claims === answer) truthTellters += 1;
    }
    if (truthTellters === spec.truthCount) {
      valid.push(answer);
    }
  }

  return valid;
}

/**
 * Chain logic: verify the path is a reachable chain ending at answerId.
 * Returns [answerId] if the path is valid and acyclic; otherwise [].
 */
function solveChain(spec: ChainLogic): string[] {
  if (spec.path.length === 0) return [];
  if (spec.path[spec.path.length - 1] !== spec.answerId) return [];
  const seen = new Set<string>();
  for (const id of spec.path) {
    if (seen.has(id)) return [];
    seen.add(id);
  }
  return [spec.answerId];
}

/** Return every answer id that satisfies the logic. Must be exactly one for a valid case. */
export function solve(spec: LogicSpec): string[] {
  switch (spec.kind) {
    case 'filter':
      return solveFilter(spec);
    case 'truth':
      return solveTruth(spec);
    case 'chain':
      return solveChain(spec);
    default: {
      const _exhaustive: never = spec;
      return _exhaustive;
    }
  }
}

/** True when the logic has exactly one solution matching answerId. */
export function isUniqueSolution(spec: LogicSpec): boolean {
  const answers = solve(spec);
  return answers.length === 1 && answers[0] === spec.answerId;
}
