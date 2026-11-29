import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import type { Case } from '../types';
import { useDetectiveStore } from '../store';

const SUCCESS_SNIPPETS = [
  'دليل جديد',
  'وجدت فرقاً',
  'اكتملت الفروقات',
  'أحسنت',
  'صح!',
];

const ERROR_SNIPPETS = [
  'ليس فرقاً',
  'ما زالت',
  'لا يمكن',
  'انتهت',
  'لا شيء',
  'لا يكفي',
  'فكّر',
];

function feedbackKind(message: string): 'success' | 'error' | 'info' {
  if (SUCCESS_SNIPPETS.some((s) => message.includes(s))) return 'success';
  if (ERROR_SNIPPETS.some((s) => message.includes(s))) return 'error';
  return 'info';
}

/** Bridge store feedback + new-clue reveals into sonner, without layout shift. */
export function DetectiveFeedbackToaster({ caseData }: { caseData: Case | null }) {
  const feedback = useDetectiveStore((s) => s.feedback);
  const clearFeedback = useDetectiveStore((s) => s.clearFeedback);
  const play = useDetectiveStore((s) => s.play);
  const dismissReveal = useDetectiveStore((s) => s.dismissReveal);
  const prevFeedback = useRef('');
  const prevClue = useRef<string | null>(null);

  useEffect(() => {
    if (!feedback) {
      prevFeedback.current = '';
      return;
    }
    if (feedback === prevFeedback.current) return;
    // Skip redundant "دليل جديد!" when the clue toast already covers it.
    if (feedback.includes('دليل جديد') && play?.lastRevealedClueId) {
      clearFeedback();
      return;
    }
    prevFeedback.current = feedback;
    const kind = feedbackKind(feedback);
    const opts = {
      duration: 2400,
      classNames:
        kind === 'error'
          ? {
              toast:
                'rounded-2xl border border-coral/40 bg-[#fff5f5]/95 text-coral-deep shadow-[0_8px_24px_rgb(0_0_0/0.18)] backdrop-blur-sm font-ui',
              title: 'font-display font-bold text-coral-deep',
              description: 'font-semibold text-coral',
            }
          : kind === 'info'
            ? {
                toast:
                  'rounded-2xl border border-indigo-300/50 bg-indigo-50/95 text-indigo-900 shadow-[0_8px_24px_rgb(0_0_0/0.18)] backdrop-blur-sm font-ui',
                title: 'font-display font-bold text-indigo-900',
                description: 'font-semibold text-indigo-800',
              }
            : undefined,
    };
    if (kind === 'success') toast.success(feedback, opts);
    else if (kind === 'error') toast.error(feedback, opts);
    else toast(feedback, opts);
    clearFeedback();
  }, [feedback, clearFeedback, play?.lastRevealedClueId]);

  useEffect(() => {
    const clueId = play?.lastRevealedClueId ?? null;
    if (!clueId || !caseData) {
      if (!clueId) prevClue.current = null;
      return;
    }
    if (clueId === prevClue.current) return;
    prevClue.current = clueId;
    const clue = caseData.clues.find((c) => c.id === clueId);
    if (!clue) {
      dismissReveal();
      return;
    }
    toast.success('دليل جديد!', {
      description: `${clue.icon} ${clue.text}`,
      duration: 3600,
    });
    dismissReveal();
  }, [play?.lastRevealedClueId, caseData, dismissReveal]);

  return null;
}
