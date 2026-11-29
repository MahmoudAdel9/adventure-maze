export const DIFFICULTY_LABELS: Record<string, string> = {
  beginner: 'مبتدئ',
  easy: 'سهل',
  medium: 'متوسط',
  hard: 'صعب',
  expert: 'خبير',
};

export const MODE_LABELS: Record<string, string> = {
  limited: 'زقّات قليلة',
  perfect: 'حل مثالي',
  noUndo: 'من غير رجوع',
  timed: 'سباق الوقت',
  sequence: 'ترتيب الصناديق',
  daily: 'لغز اليوم',
};

/** Decoration only — not for buttons. */
export const BOX_ACCENT = {
  violet: '#7c3aed',
  wood: '#b45309',
  washFrom: '#f5f3ff',
  washTo: '#ede9fe',
} as const;
