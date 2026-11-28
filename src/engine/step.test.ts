import { describe, expect, it } from 'vitest';
import { makeInitialSnapshot } from './helpers';
import { step } from './step';
import type { GameLevel, Tile } from '../types';

function emptyTiles(cols: number, rows: number): Tile[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ kind: 'floor' as const })),
  );
}

/** Tiny open 3x3 maze (no internal walls) */
function openLevel(overrides: Partial<GameLevel> = {}): GameLevel {
  const cols = 3;
  const rows = 3;
  const cells = Array.from({ length: rows }, (_, y) =>
    Array.from({ length: cols }, (_, x) => {
      let w = 0;
      if (y === 0) w |= 1; // N
      if (x === cols - 1) w |= 2; // E
      if (y === rows - 1) w |= 4; // S
      if (x === 0) w |= 8; // W
      return w;
    }),
  );
  const start = { x: 0, y: 0 };
  const goal = { x: 2, y: 2 };
  return {
    levelIndex: 0,
    id: 'test',
    maze: { cols, rows, cells },
    tiles: emptyTiles(cols, rows),
    entities: [],
    start,
    goal,
    initial: makeInitialSnapshot(start),
    optimal: 4,
    optimalBySubset: [4, -1, -1, -1, -1, -1, -1, -1],
    features: {
      stars: 0,
      doors: 0,
      portals: 0,
      obstacles: 0,
      fragile: 0,
      slippery: 0,
      oneWay: 0,
      switches: 0,
      golden: false,
    },
    bonus: false,
    ...overrides,
  };
}

describe('engine.step', () => {
  it('moves into open cells and counts moves', () => {
    const level = openLevel();
    const { snap, events } = step(level, level.initial, 'E');
    expect(snap.pos).toEqual({ x: 1, y: 0 });
    expect(snap.moves).toBe(1);
    expect(events).toContain('step');
  });

  it('bumps into walls without moving', () => {
    const level = openLevel();
    const { snap, events } = step(level, level.initial, 'W');
    expect(snap.pos).toEqual(level.initial.pos);
    expect(snap.moves).toBe(0);
    expect(events).toContain('bump');
  });

  it('collects a star', () => {
    const level = openLevel({
      entities: [{ kind: 'star', id: 0, pos: { x: 1, y: 0 } }],
    });
    const { snap, events } = step(level, level.initial, 'E');
    expect(snap.collectedStars & 1).toBeTruthy();
    expect(events).toContain('collect-star');
  });

  it('unlocks a door with a key', () => {
    const level = openLevel({
      entities: [
        { kind: 'key', color: 'gold', pos: { x: 1, y: 0 } },
        { kind: 'door', color: 'gold', pos: { x: 2, y: 0 } },
      ],
    });
    let snap = level.initial;
    ({ snap } = step(level, snap, 'E'));
    expect(snap.keys & 1).toBeTruthy();
    const res = step(level, snap, 'E');
    expect(res.snap.pos).toEqual({ x: 2, y: 0 });
    expect(res.events).toContain('unlock');
    expect(res.snap.openedDoors & 1).toBeTruthy();
  });

  it('blocks door without key', () => {
    const level = openLevel({
      entities: [{ kind: 'door', color: 'gold', pos: { x: 1, y: 0 } }],
    });
    const { snap, events } = step(level, level.initial, 'E');
    expect(snap.pos).toEqual({ x: 0, y: 0 });
    expect(events).toContain('bump');
  });

  it('teleports through portals', () => {
    const level = openLevel({
      entities: [
        { kind: 'portal', pairId: 0, pos: { x: 1, y: 0 } },
        { kind: 'portal', pairId: 0, pos: { x: 2, y: 2 } },
      ],
    });
    const { snap, events } = step(level, level.initial, 'E');
    expect(snap.pos).toEqual({ x: 2, y: 2 });
    expect(events).toContain('teleport');
  });

  it('slides on slippery tiles', () => {
    const tiles = emptyTiles(3, 3);
    tiles[0]![1] = { kind: 'slippery' };
    const level = openLevel({ tiles });
    const { snap, events } = step(level, level.initial, 'E');
    expect(snap.pos).toEqual({ x: 2, y: 0 });
    expect(events).toContain('slide');
  });

  it('breaks fragile tiles after leaving', () => {
    const tiles = emptyTiles(3, 3);
    tiles[0]![0] = { kind: 'fragile' };
    const level = openLevel({ tiles });
    const { snap, events } = step(level, level.initial, 'E');
    expect(events).toContain('fall');
    expect(snap.brokenFragile.length).toBe(1);
    // Cannot return
    const back = step(level, snap, 'W');
    expect(back.events).toContain('bump');
  });

  it('toggles switches and opens gates', () => {
    const tiles = emptyTiles(3, 3);
    tiles[0]![1] = { kind: 'switch', switchId: 0 };
    const level = openLevel({
      tiles,
      entities: [
        { kind: 'gate', switchId: 0, openByDefault: false, pos: { x: 1, y: 1 } },
      ],
    });
    // Gate blocks south from (1,0) initially — go to switch first
    let snap = level.initial;
    ({ snap } = step(level, snap, 'E'));
    expect(snap.switches & 1).toBeTruthy();
    const through = step(level, snap, 'S');
    expect(through.snap.pos).toEqual({ x: 1, y: 1 });
  });

  it('respects one-way tiles', () => {
    const tiles = emptyTiles(3, 3);
    tiles[0]![1] = { kind: 'oneWay', dir: 'E' };
    const level = openLevel({ tiles });
    let snap = level.initial;
    ({ snap } = step(level, snap, 'E'));
    expect(snap.pos).toEqual({ x: 1, y: 0 });
    const back = step(level, snap, 'W');
    expect(back.events).toContain('bump');
  });

  it('blocks obstacle collision without penalty', () => {
    const level = openLevel({
      entities: [
        {
          kind: 'obstacle',
          id: 0,
          // Stationary obstacle occupies (1,0) every turn
          path: [{ x: 1, y: 0 }],
          mode: 'loop',
        },
      ],
    });
    const { snap, events } = step(level, level.initial, 'E');
    expect(snap.pos).toEqual({ x: 0, y: 0 });
    expect(snap.moves).toBe(0);
    expect(events).toContain('blocked-obstacle');
  });

  it('emits win on goal', () => {
    const level = openLevel({ goal: { x: 1, y: 0 } });
    const { events } = step(level, level.initial, 'E');
    expect(events).toContain('win');
  });
});
