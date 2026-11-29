import { describe, expect, it } from 'vitest';
import { defaultThresholds, rateStars } from './rating';

describe('boxpusher rating', () => {
  const th = defaultThresholds(10, 4);

  it('gives 3 stars within both targets', () => {
    const r = rateStars(10, 4, th);
    expect(r.stars).toBe(3);
    expect(r.label).toBe('برافو');
  });

  it('gives 2 stars with a small overshoot', () => {
    const r = rateStars(th.moves.two, th.pushes.two, th);
    expect(r.stars).toBe(2);
    expect(r.label).toBe('حلو');
  });

  it('gives 1 star when inefficient', () => {
    const r = rateStars(th.moves.two + 5, th.pushes.two + 5, th);
    expect(r.stars).toBe(1);
    expect(r.label).toBe('خلّصت المرحلة');
  });

  it('caps at 2 stars when a hint was used', () => {
    const r = rateStars(10, 4, th, { hintsUsed: 1 });
    expect(r.stars).toBe(2);
  });
});
