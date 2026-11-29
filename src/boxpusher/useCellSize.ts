import { useEffect, useState, type RefObject } from 'react';

/**
 * Pick a cell size that fits the board container.
 */
export function useCellSize(
  containerRef: RefObject<HTMLElement | null>,
  cols: number,
  rows: number,
): number {
  const [cell, setCell] = useState(36);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const measure = () => {
      const h = el.clientHeight;
      const w = el.clientWidth;
      if (h <= 0 || w <= 0) return;
      const gap = 2;
      const fromW = Math.floor((w - gap * 2) / cols);
      const fromH = Math.floor((h - gap * 2) / rows);
      setCell(Math.max(22, Math.min(52, Math.min(fromW, fromH))));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerRef, cols, rows]);

  return cell;
}
