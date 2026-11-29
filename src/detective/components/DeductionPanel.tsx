import { X } from 'lucide-react';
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
    <div
      className="fixed inset-0 z-40 flex animate-[fadeOverlay_0.2s_ease] items-end justify-center bg-black/45 p-3 backdrop-blur-[3px] sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deduce-title"
      onClick={() => {
        if (play.phase === 'answer') setDeductionOpen(false);
      }}
    >
      <div
        className={[
          'relative max-h-[85dvh] w-full max-w-[400px] overflow-y-auto rounded-[24px] border-2 border-indigo-300/50 bg-linear-to-b from-[#f8f7ff] to-[#eef0ff] p-4 shadow-[0_16px_40px_rgb(0_0_0/0.25)]',
          shake ? 'animate-[detShake_0.4s_ease]' : 'animate-[cardFlyIn_0.35s_var(--ease-spring)]',
        ].join(' ')}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 id="deduce-title" className="font-display text-[1.25rem] font-extrabold text-ink">
            {isProof ? 'أي دليل يثبت؟' : 'من فعلها؟'}
          </h2>
          {play.phase === 'answer' && (
            <button
              type="button"
              onClick={() => setDeductionOpen(false)}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/70 text-ink-soft"
              aria-label="إغلاق"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Steps indicator */}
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
              <button
                key={opt.id}
                type="button"
                onClick={() => submitAnswer(opt.id)}
                className="flex min-h-[56px] items-center gap-3 rounded-2xl border-2 border-indigo-200/60 bg-white px-4 py-3.5 text-start font-display text-[1.1rem] font-bold text-ink shadow-[0_3px_0_rgb(99_102_241/0.15)] transition hover:-translate-y-px active:translate-y-[2px]"
              >
                <span className="text-[1.8rem]">{opt.emoji}</span>
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        )}

        {isProof && (
          <div className="flex flex-col gap-2.5">
            {discoveredClues.map((clue) => (
              <button
                key={clue.id}
                type="button"
                onClick={() => submitProof(clue.id)}
                className="flex min-h-[64px] items-start gap-3 rounded-2xl border-2 border-amber-200/70 bg-white px-4 py-3.5 text-start transition hover:-translate-y-px active:translate-y-[2px]"
              >
                <span className="text-[1.6rem]">{clue.icon}</span>
                <span className="text-[0.95rem] font-semibold leading-snug text-ink">
                  {clue.text}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
