/** Friendly, distinct block colors for kids (avoid purple glow tropes). */
const PALETTE = [
  '#3d8bfd', // blue
  '#2f9e5b', // green
  '#e6a817', // gold
  '#5ec4c0', // teal
  '#ff8c42', // orange
  '#7b6cf6', // soft indigo (secondary only)
  '#d97706', // amber
  '#0ea5a4', // cyan
  '#65a30d', // lime
  '#ea580c', // deep orange
  '#0891b2', // sky
  '#ca8a04', // mustard
];

export function blockColor(id: string, target?: boolean): string {
  if (target || id === 'X') return '#e11d48'; // rose/red target
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length]!;
}

export function blockBorder(color: string): string {
  // Darken roughly for a 3D lip
  return color;
}
