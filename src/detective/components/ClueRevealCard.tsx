import { Overlay } from '@/components/Overlay';
import { Button } from '@/components/ui/button';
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

  const isStatement = clue.kind === 'statement';
  const title = isStatement ? 'قول المتهم' : 'دليل جديد!';

  return (
    <Overlay
      labelledBy="clue-reveal-title"
      tone="detective"
      zIndex={60}
      onBackdropClick={dismissReveal}
    >
      <div
        className={[
          'overlay-card w-full max-w-[340px] animate-[clueReveal_0.45s_var(--ease-spring)] rounded-[28px] border-2 px-6 pb-6 pt-8 text-center shadow-[0_18px_44px_rgb(0_0_0/0.28)]',
          isStatement
            ? 'border-indigo-300/60 bg-linear-to-b from-[#f8f7ff] to-[#e8eaff]'
            : 'border-amber-300/70 bg-linear-to-b from-[#fffbeb] to-[#fef3c7]',
        ].join(' ')}
      >
        <p
          id="clue-reveal-title"
          className={[
            'mb-3 text-[0.95rem] font-bold',
            isStatement ? 'text-indigo-800' : 'text-amber-800',
          ].join(' ')}
        >
          {title}
        </p>
        <div className="mb-4 text-[3.5rem] leading-none drop-shadow-sm">{clue.icon}</div>
        <p className="mb-6 text-[1.1rem] font-bold leading-relaxed text-ink">{clue.text}</p>
        <Button
          type="button"
          onClick={dismissReveal}
          size="lg"
          className={[
            'w-full px-5 py-4 text-[1.15rem]',
            isStatement
              ? 'bg-linear-to-b from-indigo-400 to-indigo-600 shadow-[0_4px_0_rgb(55_48_163)]'
              : 'bg-linear-to-b from-amber-400 to-amber-600 shadow-[0_4px_0_rgb(180_120_20)]',
          ].join(' ')}
        >
          حسناً
        </Button>
      </div>
    </Overlay>
  );
}
