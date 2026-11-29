import type {
  Bottle,
  ColorId,
  PourReject,
  PourResult,
  Puzzle,
} from './types';

export function clonePuzzle(p: Puzzle): Puzzle {
  return {
    capacity: p.capacity,
    bottles: p.bottles.map((b) => b.slice()),
  };
}

export function freeSpace(bottle: Bottle, capacity: number): number {
  return capacity - bottle.length;
}

export function topColor(bottle: Bottle): ColorId | null {
  if (!bottle.length) return null;
  return bottle[bottle.length - 1]!;
}

/** Contiguous same-color run at the top of a bottle. */
export function topRun(bottle: Bottle): { color: ColorId; count: number } | null {
  if (!bottle.length) return null;
  const color = bottle[bottle.length - 1]!;
  let count = 1;
  for (let i = bottle.length - 2; i >= 0; i--) {
    if (bottle[i] !== color) break;
    count++;
  }
  return { color, count };
}

export function isBottleComplete(bottle: Bottle, capacity: number): boolean {
  if (bottle.length !== capacity) return false;
  const c = bottle[0];
  return bottle.every((x) => x === c);
}

export function isBottleEmpty(bottle: Bottle): boolean {
  return bottle.length === 0;
}

/** True when every non-empty bottle is full of a single color. */
export function isSolved(p: Puzzle): boolean {
  return p.bottles.every(
    (b) => isBottleEmpty(b) || isBottleComplete(b, p.capacity),
  );
}

export function canPour(p: Puzzle, from: number, to: number): PourReject {
  if (from === to) return 'same';
  const src = p.bottles[from];
  const dst = p.bottles[to];
  if (!src || !dst) return 'same';
  if (!src.length) return 'emptySource';
  if (isBottleComplete(src, p.capacity)) return 'alreadyComplete';

  const free = freeSpace(dst, p.capacity);
  if (free <= 0) return 'full';

  const run = topRun(src);
  if (!run) return 'emptySource';

  if (dst.length > 0) {
    const dstTop = topColor(dst);
    if (dstTop !== run.color) return 'colorMismatch';
  }

  return 'ok';
}

export function pour(p: Puzzle, from: number, to: number): PourResult | null {
  if (canPour(p, from, to) !== 'ok') return null;

  const next = clonePuzzle(p);
  const src = next.bottles[from]!;
  const dst = next.bottles[to]!;
  const run = topRun(src)!;
  const amount = Math.min(run.count, freeSpace(dst, next.capacity));

  for (let i = 0; i < amount; i++) {
    dst.push(src.pop()!);
  }

  return {
    puzzle: next,
    record: { from, to, color: run.color, count: amount },
  };
}

/** Undo a pour by moving `count` units of `color` from `to` back to `from`. */
export function undoPour(p: Puzzle, record: { from: number; to: number; count: number }): Puzzle {
  const next = clonePuzzle(p);
  const src = next.bottles[record.to]!;
  const dst = next.bottles[record.from]!;
  for (let i = 0; i < record.count; i++) {
    const unit = src.pop();
    if (unit === undefined) break;
    dst.push(unit);
  }
  return next;
}

export function legalPours(p: Puzzle): Array<{ from: number; to: number }> {
  const moves: Array<{ from: number; to: number }> = [];
  const n = p.bottles.length;
  for (let from = 0; from < n; from++) {
    for (let to = 0; to < n; to++) {
      if (canPour(p, from, to) === 'ok') moves.push({ from, to });
    }
  }
  return moves;
}

/**
 * Canonical key: bottles sorted lexicographically so bottle order does not
 * create duplicate states for the solver.
 */
export function canonicalKey(p: Puzzle): string {
  const parts = p.bottles.map((b) => b.join(',') || '_');
  parts.sort();
  return `${p.capacity}|${parts.join(';')}`;
}

export function validatePuzzle(p: Puzzle): string[] {
  const errors: string[] = [];
  if (p.capacity < 2) errors.push('capacity must be >= 2');
  if (!p.bottles.length) errors.push('no bottles');

  const counts = new Map<ColorId, number>();
  for (let i = 0; i < p.bottles.length; i++) {
    const b = p.bottles[i]!;
    if (b.length > p.capacity) {
      errors.push(`bottle ${i} over capacity (${b.length}/${p.capacity})`);
    }
    for (const c of b) {
      if (!Number.isInteger(c) || c < 0) {
        errors.push(`invalid color ${c} in bottle ${i}`);
      }
      counts.set(c, (counts.get(c) || 0) + 1);
    }
  }

  for (const [color, n] of counts) {
    if (n !== p.capacity) {
      errors.push(`color ${color} appears ${n} times (need ${p.capacity})`);
    }
  }

  return errors;
}

export function bottleLabel(bottle: Bottle): string {
  if (!bottle.length) return 'فاضية';
  return bottle.map(String).join('-');
}
