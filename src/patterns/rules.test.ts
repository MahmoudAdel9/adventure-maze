import { describe, expect, it } from 'vitest';
import {
  alternatingSteps,
  arithmetic,
  combine,
  geometric,
  growingStep,
  itemKey,
  repeatUnit,
  rotate,
} from './rules';

describe('pattern rule builders', () => {
  it('repeatUnit punches the missing slot', () => {
    const unit = [
      { shape: 'circle' as const, color: 'red' as const },
      { shape: 'circle' as const, color: 'blue' as const },
    ];
    const { sequence, answer, full } = repeatUnit(unit, 5, 4);
    expect(full).toHaveLength(5);
    expect(sequence[4]).toBeNull();
    expect(itemKey(answer)).toBe(itemKey({ shape: 'circle', color: 'red' }));
    expect(sequence.filter((x) => x === null)).toHaveLength(1);
  });

  it('arithmetic builds +2 sequence', () => {
    const { full, answer } = arithmetic(2, 2, 5, 4);
    expect(full.map((x) => x.value)).toEqual([2, 4, 6, 8, 10]);
    expect(answer.value).toBe(10);
  });

  it('geometric builds ×2 sequence', () => {
    const { full } = geometric(1, 2, 5, 4);
    expect(full.map((x) => x.value)).toEqual([1, 2, 4, 8, 16]);
  });

  it('alternatingSteps +2,+1', () => {
    const { full } = alternatingSteps(1, [2, 1], 6, 5);
    expect(full.map((x) => x.value)).toEqual([1, 3, 4, 6, 7, 9]);
  });

  it('growingStep 1,2,4,7,11,16', () => {
    const { full } = growingStep(1, 6, 5);
    expect(full.map((x) => x.value)).toEqual([1, 2, 4, 7, 11, 16]);
  });

  it('rotate steps by 90', () => {
    const { full } = rotate(
      { shape: 'arrow', color: 'red', size: 'm', rotation: 0 },
      90,
      4,
      3,
    );
    expect(full.map((x) => x.rotation)).toEqual([0, 90, 180, 270]);
  });

  it('combine zips property streams', () => {
    const colors = [{ color: 'red' as const }, { color: 'blue' as const }];
    const shapes = [
      { shape: 'circle' as const, size: 'm' as const },
      { shape: 'square' as const, size: 'm' as const },
    ];
    const { answer, sequence } = combine([colors, shapes], 1);
    expect(sequence[0]).toEqual({ color: 'red', shape: 'circle', size: 'm' });
    expect(sequence[1]).toBeNull();
    expect(answer).toEqual({ color: 'blue', shape: 'square', size: 'm' });
  });
});
