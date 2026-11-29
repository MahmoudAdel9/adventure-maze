import { useEffect } from 'react';
import { useDetectiveStore } from '../store';

export function DetectiveAchievementToast() {
  const toasts = useDetectiveStore((s) => s.toastAchievements);
  const clearToasts = useDetectiveStore((s) => s.clearToasts);

  useEffect(() => {
    if (!toasts.length) return;
    const t = setTimeout(() => clearToasts(), 3200);
    return () => clearTimeout(t);
  }, [toasts, clearToasts]);

  if (!toasts.length) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top,0px))] z-[60] flex flex-col items-center gap-2 px-3">
      {toasts.map((title) => (
        <div
          key={title}
          className="animate-[cardFlyIn_0.4s_var(--ease-spring)] rounded-2xl border-2 border-amber-300/70 bg-amber-50 px-4 py-2.5 text-center font-display text-[0.95rem] font-bold text-amber-900 shadow-lg"
        >
          🏅 {title}
        </div>
      ))}
    </div>
  );
}
