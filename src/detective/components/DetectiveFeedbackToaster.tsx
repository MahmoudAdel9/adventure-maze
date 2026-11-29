import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { useDetectiveStore } from '../store';

const SUCCESS_SNIPPETS = ['وجدت فرقاً', 'اكتملت الفروقات', 'أحسنت', 'صح!'];

const ERROR_SNIPPETS = [
  'ليس فرقاً',
  'ما زالت',
  'لا يمكن',
  'انتهت',
  'لا شيء',
  'لا يكفي',
  'فكّر',
];

/** Messages handled by ClueRevealCard dialog — don't also toast them. */
const DIALOG_COVERED = ['دليل جديد', 'قرأت هذا من قبل'];

function feedbackKind(message: string): 'success' | 'error' | 'info' {
  if (SUCCESS_SNIPPETS.some((s) => message.includes(s))) return 'success';
  if (ERROR_SNIPPETS.some((s) => message.includes(s))) return 'error';
  return 'info';
}

/** Bridge short store feedback into sonner (clue/statement reveals use a dialog). */
export function DetectiveFeedbackToaster() {
  const feedback = useDetectiveStore((s) => s.feedback);
  const clearFeedback = useDetectiveStore((s) => s.clearFeedback);
  const prevFeedback = useRef('');

  useEffect(() => {
    if (!feedback) {
      prevFeedback.current = '';
      return;
    }
    if (feedback === prevFeedback.current) return;
    if (DIALOG_COVERED.some((s) => feedback.includes(s))) {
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
  }, [feedback, clearFeedback]);

  return null;
}
