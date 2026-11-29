/**
 * Juice-box palette: saturated, clearly distinct hues for ages 7–10.
 * Avoid near-neighbors (no teal≈green, no muddy brown).
 */
export const COLOR_PALETTE = [
  { id: 0, name: 'أحمر', hex: '#ff3b4a', mid: '#ff6b76', light: '#ffb3b9' },
  { id: 1, name: 'أزرق', hex: '#2f6bff', mid: '#5b8cff', light: '#a8c0ff' },
  { id: 2, name: 'أخضر', hex: '#20c45a', mid: '#4dd97a', light: '#a6f0bf' },
  { id: 3, name: 'أصفر', hex: '#ffc400', mid: '#ffd54a', light: '#ffe9a0' },
  { id: 4, name: 'بنفسجي', hex: '#9b4dff', mid: '#b57aff', light: '#d9b8ff' },
  { id: 5, name: 'برتقالي', hex: '#ff7a1a', mid: '#ff9a4d', light: '#ffc499' },
  { id: 6, name: 'سماوي', hex: '#00c2e0', mid: '#3dd4ec', light: '#9aebf6' },
  { id: 7, name: 'وردي', hex: '#ff4fa3', mid: '#ff7ebb', light: '#ffc2de' },
  { id: 8, name: 'ليموني', hex: '#8bcf00', mid: '#a8e04a', light: '#d4f59a' },
] as const;

export const COLOR_COUNT = COLOR_PALETTE.length;

export function colorName(id: number): string {
  return COLOR_PALETTE[id]?.name ?? `لون ${id}`;
}

export function colorHex(id: number): string {
  return COLOR_PALETTE[id]?.hex ?? '#888';
}

/** Liquid fill: bright mid band with deeper base — reads as juice, not chalk. */
export function colorGradient(id: number): string {
  const c = COLOR_PALETTE[id];
  if (!c) return 'linear-gradient(180deg, #bbb, #888)';
  return `linear-gradient(180deg, ${c.mid} 0%, ${c.hex} 55%, ${c.hex} 100%)`;
}

/** Soft highlight stripe across the top of a liquid layer. */
export function colorShine(id: number): string {
  const c = COLOR_PALETTE[id];
  if (!c) return 'transparent';
  return `linear-gradient(180deg, ${c.light}cc 0%, transparent 70%)`;
}
