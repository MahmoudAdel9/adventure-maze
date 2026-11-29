import { useEffect, useState, type RefObject } from 'react';

/**
 * Pick a tile size (40–58px) that fits the available middle-area height
 * for a sequence row + choice grid without covering chrome.
 */
export function useTileSize(
  containerRef: RefObject<HTMLElement | null>,
  choiceCount: number,
): number {
  const [size, setSize] = useState(52);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const measure = () => {
      const h = el.clientHeight;
      const w = el.clientWidth;
      if (h <= 0 || w <= 0) return;

      // Sequence row (~1 tile + padding) + choice grid (~2 rows) + gaps/labels
      const cols = choiceCount <= 3 ? 3 : 2;
      const choiceRows = Math.ceil(choiceCount / cols);
      // Rough vertical budget: label + sequence + hint slot + choices + gaps ≈ 5 tiles worth
      const verticalSlots = 1.6 + choiceRows + 0.8;
      const fromHeight = Math.floor((h - 48) / verticalSlots);
      const fromWidth = Math.floor((w - 24) / Math.max(cols, 4));
      const next = Math.max(40, Math.min(58, Math.min(fromHeight, fromWidth)));
      setSize(next);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerRef, choiceCount]);

  return size;
}
