import type { Case } from '../types';
import { useDetectiveStore } from '../store';

interface Props {
  caseData: Case;
}

export function ClueRevealCard({ caseData }: Props) {
  const play = useDetectiveStore((s) => s.play);
  const dismissReveal = useDetectiveStore((s) => s.dismissReveal);

  if (!play?.lastRevealedClueId) return null;
  const clue = caseData.clues.find((c) => c.id === play.lastRevealedClueId);
  if (!clue) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex animate-[fadeOverlay_0.2s_ease] items-center justify-center bg-black/45 p-4 backdrop-blur-[4px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="clue-reveal-title"
    >
      <div className="w-full max-w-[340px] animate-[clueReveal_0.45s_var(--ease-spring)] rounded-[28px] border-2 border-amber-300/70 bg-linear-to-b from-[#fffbeb] to-[#fef3c7] px-6 pb-6 pt-8 text-center shadow-[0_18px_44px_rgb(0_0_0/0.25)]">
        <p id="clue-reveal-title" className="mb-3 text-[0.9rem] font-bold text-amber-800">
          دليل جديد!
        </p>
        <div className="mb-4 text-[3.5rem] leading-none drop-shadow-sm">{clue.icon}</div>
        <p className="mb-6 text-[1.1rem] font-bold leading-relaxed text-ink">{clue.text}</p>
        <button
          type="button"
          onClick={dismissReveal}
          className="w-full rounded-2xl bg-linear-to-b from-amber-400 to-amber-600 px-5 py-4 font-display text-[1.15rem] font-bold text-white shadow-[0_4px_0_rgb(180_120_20)] transition active:translate-y-[3px]"
        >
          حسناً
        </button>
      </div>
    </div>
  );
}
