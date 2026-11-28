const arNum = new Intl.NumberFormat('ar-EG');

export function toArabicDigits(n: number | null | undefined | string): string {
  if (n === null || n === undefined || n === '—') return '—';
  return arNum.format(Number(n));
}
