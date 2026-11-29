import { useEffect, useState, type RefObject } from 'react';

export interface BottleSize {
  width: number;
  height: number;
  rows: 1 | 2;
}

/**
 * Pick bottle width/height (and 1–2 rows) that fit the board container.
 */
export function useBottleSize(
  containerRef: RefObject<HTMLElement | null>,
  bottleCount: number,
): BottleSize {
  const [size, setSize] = useState<BottleSize>({ width: 56, height: 140, rows: 1 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const measure = () => {
      const h = el.clientHeight;
      const w = el.clientWidth;
      if (h <= 0 || w <= 0) return;

      const rows: 1 | 2 = bottleCount > 6 || (w < 360 && bottleCount > 4) ? 2 : 1;
      const perRow = Math.ceil(bottleCount / rows);
      const gap = 10;
      const fromWidth = Math.floor((w - gap * (perRow + 1)) / perRow);
      const rowBudget = (h - gap * (rows + 1)) / rows;
      // Bottle aspect ~ 1 : 2.4
      let width = Math.max(44, Math.min(72, fromWidth));
      let height = Math.round(width * 2.45);
      if (height > rowBudget - 8) {
        height = Math.max(100, Math.floor(rowBudget - 8));
        width = Math.max(44, Math.min(72, Math.round(height / 2.45)));
      }
      setSize({ width, height, rows });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerRef, bottleCount]);

  return size;
}
