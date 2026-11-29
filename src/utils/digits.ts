const arNum = new Intl.NumberFormat('ar-EG');

export function toArabicDigits(n: number | null | undefined | string): string {
  if (n === null || n === undefined || n === '—') return '—';
  return arNum.format(Number(n));
}

/** Progress as total/done so the larger total sits on the left under LTR. */
export function progressFraction(done: number, total: number): string {
  return `${toArabicDigits(total)}/${toArabicDigits(done)}`;
}
