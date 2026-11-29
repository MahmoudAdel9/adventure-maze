import { describe, expect, it } from 'vitest';
import {
  isBoxOnTarget,
  isSolved,
  move,
  parseLevel,
  validateLevel,
} from './engine';
import { cloneSnap } from './types';

describe('boxpusher engine', () => {
  it('parses a simple level', () => {
    const p = parseLevel(['#####', '#@$o#', '#####']);
    expect(p.start.boxes).toHaveLength(1);
    expect(p.grid.targets).toHaveLength(1);
    expect(validateLevel(p.grid, p.start)).toEqual([]);
    expect(p.grid.cols).toBeGreaterThan(0);
    expect(p.start.player).toBeTruthy();
  });

  it('walks into empty cells and counts moves', () => {
    const p = parseLevel(['######', '#@  o#', '#  $ #', '######']);
    const r = move(p.grid, p.start, 'E');
    expect(r).not.toBeNull();
    expect(r!.snap.player.x).toBe(p.start.player.x + 1);
    expect(r!.snap.moves).toBe(1);
    expect(r!.snap.pushes).toBe(0);
    expect(r!.events).toContain('step');
  });

  it('pushes a box onto a target', () => {
    const p = parseLevel(['#####', '#@$o#', '#####']);
    const r = move(p.grid, p.start, 'E');
    expect(r).not.toBeNull();
    expect(r!.pushedBox).toBe(0);
    expect(r!.snap.pushes).toBe(1);
    expect(r!.events).toContain('push');
    expect(r!.events).toContain('boxOnTarget');
    expect(isSolved(p.grid, r!.snap)).toBe(true);
    expect(r!.events).toContain('win');
  });

  it('rejects pulling and double-push', () => {
    const p = parseLevel(['#######', '#@$$oo#', '#######']);
    const r = move(p.grid, p.start, 'E');
    expect(r).toBeNull();
  });

  it('rejects push into wall', () => {
    const p = parseLevel(['#####', '#@$##', '#  o#', '#####']);
    const r = move(p.grid, p.start, 'E');
    expect(r).toBeNull();
  });

  it('does not change state on invalid move', () => {
    const q = parseLevel(['#####', '#@$o#', '#####']);
    const before = cloneSnap(q.start);
    const r = move(q.grid, q.start, 'N'); // into wall
    expect(r).toBeNull();
    expect(q.start).toEqual(before);
  });

  it('slides on ice', () => {
    const p = parseLevel([
      '########',
      '#@~~  o#',
      '#   $  #',
      '########',
    ]);
    const r = move(p.grid, p.start, 'E');
    expect(r).not.toBeNull();
    expect(r!.events).toContain('slide');
    // Player slides across ice until non-ice
    expect(r!.snap.player.x).toBeGreaterThan(p.start.player.x + 1);
  });

  it('respects one-way tiles', () => {
    const p = parseLevel([
      '######',
      '#@> o#',
      '#  $ #',
      '######',
    ]);
    const east = move(p.grid, p.start, 'E');
    expect(east).not.toBeNull();
    // From the one-way cell, cannot go west back through it from the east side
    // Entering one-way from wrong dir:
    const p2 = parseLevel([
      '######',
      '# @<$#',
      '#o   #',
      '######',
    ]);
    // Player east of <, trying to move west onto <: dir W, tile wants W — OK
    const ok = move(p2.grid, p2.start, 'W');
    expect(ok).not.toBeNull();
    const p3 = parseLevel([
      '######',
      '#@ >$#',
      '#o   #',
      '######',
    ]);
    // Move onto > going east — OK
    const step = move(p3.grid, p3.start, 'E');
    expect(step).not.toBeNull();
    // From on >, try south — can leave; try enter > from south in another setup
    const p4 = parseLevel([
      '#####',
      '# @ #',
      '# >$#',
      '#o  #',
      '#####',
    ]);
    // Move south onto > while moving S, but tile wants E — blocked
    const blocked = move(p4.grid, p4.start, 'S');
    expect(blocked).toBeNull();
  });

  it('breaks fragile tiles after leaving', () => {
    const p = parseLevel([
      '#######',
      '#@=  o#',
      '#   $ #',
      '#######',
    ]);
    const onto = move(p.grid, p.start, 'E');
    expect(onto).not.toBeNull();
    expect(onto!.snap.brokenFragile.length).toBe(0);
    const off = move(p.grid, onto!.snap, 'E');
    expect(off).not.toBeNull();
    expect(off!.events).toContain('fall');
    expect(off!.snap.brokenFragile.length).toBe(1);
    // Cannot walk back onto broken cell
    const back = move(p.grid, off!.snap, 'W');
    expect(back).toBeNull();
  });

  it('teleports the player between paired pads', () => {
    const p = parseLevel([
      '########',
      '#@A  Ao#',
      '#   $  #',
      '########',
    ]);
    const r = move(p.grid, p.start, 'E');
    expect(r).not.toBeNull();
    expect(r!.events).toContain('teleport');
    // Should appear on the other A
    expect(r!.snap.player.x).toBeGreaterThan(3);
  });

  it('toggles a switch door', () => {
    const p = parseLevel([
      '#######',
      '#@S D$#',
      '#    o#',
      '#######',
    ]);
    // Door is closed initially — cannot walk through D
    // First step onto S
    const r1 = move(p.grid, p.start, 'E');
    expect(r1).not.toBeNull();
    expect(r1!.events).toContain('switch');
    expect(r1!.snap.switches & 1).toBeTruthy();
  });

  it('picks up a key and unlocks a gate', () => {
    const p = parseLevel([
      '######',
      '#@KG$#',
      '#   o#',
      '######',
    ]);
    const r1 = move(p.grid, p.start, 'E');
    expect(r1).not.toBeNull();
    expect(r1!.events).toContain('key');
    expect(r1!.snap.keys & 1).toBeTruthy();
    // Walk onto G
    const r2 = move(p.grid, r1!.snap, 'E');
    expect(r2).not.toBeNull();
    expect(r2!.events).toContain('unlock');
  });

  it('restores exact state via snapshot clone (undo model)', () => {
    const p = parseLevel(['#####', '#@$o#', '#####']);
    const before = cloneSnap(p.start);
    const r = move(p.grid, p.start, 'E');
    expect(r).not.toBeNull();
    expect(isSolved(p.grid, r!.snap)).toBe(true);
    // Undo = restore before
    expect(isSolved(p.grid, before)).toBe(false);
    expect(before.moves).toBe(0);
    expect(isBoxOnTarget(p.grid, before.boxes[0]!)).toBe(false);
  });
});
