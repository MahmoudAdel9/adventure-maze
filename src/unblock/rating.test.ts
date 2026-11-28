import { describe, expect, it } from 'vitest';
import { defaultThresholds, stars } from './rating';

describe('rating', () => {
  it('awards 3/2/1 stars from thresholds', () => {
    const t = defaultThresholds(10);
    expect(t.three).toBe(10);
    expect(t.two).toBe(10 + Math.max(2, Math.ceil(10 * 0.3)));
    expect(stars(10, t).stars).toBe(3);
    expect(stars(t.two, t).stars).toBe(2);
    expect(stars(t.two + 1, t).stars).toBe(1);
  });
});
