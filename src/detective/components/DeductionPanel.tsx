import { X } from 'lucide-react';
import { Overlay } from '@/components/Overlay';
import { Button } from '@/components/ui/button';
import type { Case } from '../types';
import { useDetectiveStore } from '../store';

interface Props {
  caseData: Case;
}

export function DeductionPanel({ caseData }: Props) {
  const play = useDetectiveStore((s) => s.play);
  const deductionOpen = useDetectiveStore((s) => s.deductionOpen);
  const setDeductionOpen = useDetectiveStore((s) => s.setDeductionOpen);
  const submitAnswer = useDetectiveStore((s) => s.submitAnswer);
  const submitProof = useDetectiveStore((s) => s.submitProof);
  const shake = useDetectiveStore((s) => s.shake);
  const feedback = useDetectiveStore((s) => s.feedback);

  if (!play || !deductionOpen) return null;

  const isProof = play.phase === 'proof';
  const discoveredClues = caseData.clues.filter((c) => play.discovered.includes(c.id));

  return (
    <Overlay
      labelledBy="deduce-title"
      tone="dark"
      variant="sheet"
      zIndex={40}
      onBackdropClick={() => {
        if (play.phase === 'answer') setDeductionOpen(false);
      }}
    >
      <div
        className={[
          'overlay-card relative max-h-[min(85dvh,100%)] w-full max-w-[400px] overflow-y-auto overscroll-contain rounded-[24px] border-2 border-indigo-300/50 bg-linear-to-b from-[#f8f7ff] to-[#eef0ff] p-4 shadow-[0_16px_40px_rgb(0_0_0/0.25)]',
          shake ? 'animate-[detShake_0.4s_ease]' : 'animate-[cardFlyIn_0.35s_var(--ease-spring)]',
        ].join(' ')}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 id="deduce-title" className="font-display text-[1.25rem] font-extrabold text-ink">
            {isProof ? 'أي دليل يثبت؟' : 'من فعلها؟'}
          </h2>
          {play.phase === 'answer' && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setDeductionOpen(false)}
              className="border-0 bg-white/70 shadow-none"
              aria-label="إغلاق"
            >
              <X size={18} />
            </Button>
          )}
        </div>

        <div className="mb-4 flex gap-2">
          <div
            className={[
              'flex-1 rounded-xl py-2 text-center text-[0.8rem] font-bold',
              !isProof ? 'bg-indigo-200 text-indigo-950' : 'bg-leaf/20 text-leaf-deep',
            ].join(' ')}
          >
            ١ الإجابة {!isProof ? '' : '✓'}
          </div>
          <div
            className={[
              'flex-1 rounded-xl py-2 text-center text-[0.8rem] font-bold',
              isProof ? 'bg-indigo-200 text-indigo-950' : 'bg-white/50 text-ink-mute',
            ].join(' ')}
          >
            ٢ الدليل
          </div>
        </div>

        <p className="mb-3 text-center text-[1rem] font-bold text-indigo-900">
          {isProof ? caseData.deduction.proofPrompt : caseData.deduction.prompt}
        </p>

        {feedback && (
          <p className="mb-3 text-center text-[0.9rem] font-bold text-coral">{feedback}</p>
        )}

        {!isProof && (
          <div className="flex flex-col gap-2.5">
            {caseData.deduction.options.map((opt) => (
              <Button
                key={opt.id}
                type="button"
                variant="ghost"
                onClick={() => submitAnswer(opt.id)}
                className="h-auto min-h-[56px] w-full justify-start gap-3 rounded-2xl border-2 border-indigo-200/60 bg-white px-4 py-3.5 text-start font-display text-[1.1rem] font-bold text-ink shadow-[0_3px_0_rgb(99_102_241/0.15)] hover:bg-white hover:-translate-y-px active:translate-y-[2px]"
              >
                <span className="text-[1.8rem]">{opt.emoji}</span>
                <span>{opt.label}</span>
              </Button>
            ))}
          </div>
        )}

        {isProof && (
          <div className="flex flex-col gap-2.5">
            {discoveredClues.map((clue) => (
              <Button
                key={clue.id}
                type="button"
                variant="ghost"
                onClick={() => submitProof(clue.id)}
                className="h-auto min-h-[64px] w-full items-start justify-start gap-3 rounded-2xl border-2 border-amber-200/70 bg-white px-4 py-3.5 text-start hover:bg-white hover:-translate-y-px active:translate-y-[2px]"
              >
                <span className="text-[1.6rem]">{clue.icon}</span>
                <span className="text-[0.95rem] font-semibold leading-snug text-ink">
                  {clue.text}
                </span>
              </Button>
            ))}
          </div>
        )}
      </div>
    </Overlay>
  );
}