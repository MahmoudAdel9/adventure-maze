import { useEffect, useRef } from 'react';
import { toast } from 'sonner';

/** Bridge store toast title lists into sonner, then clear the store. */
export function AchievementToaster({
  titles,
  onClear,
}: {
  titles: string[];
  onClear: () => void;
}) {
  const prev = useRef<string>('');

  useEffect(() => {
    if (!titles.length) {
      prev.current = '';
      return;
    }
    const key = titles.join('|');
    if (key === prev.current) return;
    prev.current = key;
    toast.success('إنجاز جديد!', {
      description: titles.join(' · '),
      duration: 3200,
    });
    onClear();
  }, [titles, onClear]);

  return null;
}
