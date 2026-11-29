import { Trophy } from 'lucide-react';
import { useEffect } from 'react';
import { usePatternStore } from '../store';

export function PatternAchievementToast() {
  const toasts = usePatternStore((s) => s.toastAchievements);
  const clearToasts = usePatternStore((s) => s.clearToasts);

  useEffect(() => {
    if (!toasts.length) return;
    const t = window.setTimeout(() => clearToasts(), 3200);
    return () => window.clearTimeout(t);
  }, [toasts, clearToasts]);

  if (!toasts.length) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[max(1rem,env(safe-area-inset-top,0px))] z-[60] flex justify-center px-4">
      <div className="animate-[popIn_0.35s_var(--ease-spring)] rounded-2xl border border-amber-300/70 bg-amber-50/95 px-4 py-3 shadow-[0_8px_24px_rgb(0_0_0/0.18)] backdrop-blur-sm">
        <p className="mb-1 inline-flex items-center gap-1.5 font-display text-[0.95rem] font-bold text-amber-900">
          <Trophy size={16} /> إنجاز جديد!
        </p>
        {toasts.map((t) => (
          <p key={t} className="text-[0.85rem] font-semibold text-amber-800">
            {t}
          </p>
        ))}
      </div>
    </div>
  );
}
