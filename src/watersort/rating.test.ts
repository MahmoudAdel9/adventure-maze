import { describe, expect, it } from 'vitest';
import { defaultThresholds, stars } from './rating';

describe('stars', () => {
  const th = { three: 10, two: 15 };

  it('awards 3 / 2 / 1 by thresholds', () => {
    expect(stars(8, th).stars).toBe(3);
    expect(stars(10, th).stars).toBe(3);
    expect(stars(12, th).stars).toBe(2);
    expect(stars(15, th).stars).toBe(2);
    expect(stars(20, th).stars).toBe(1);
  });

  it('caps at 2 stars when an extra bottle was used', () => {
    expect(stars(8, th, { extraUsed: 1 }).stars).toBe(2);
    expect(stars(20, th, { extraUsed: 1 }).stars).toBe(1);
  });
});

describe('defaultThresholds', () => {
  it('gives slack above minMoves', () => {
    const th = defaultThresholds(10);
    expect(th.three).toBeGreaterThanOrEqual(10);
    expect(th.two).toBeGreaterThan(th.three);
  });
});
