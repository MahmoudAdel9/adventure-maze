import {
  BookOpen,
  Lightbulb,
  RotateCcw,
  Search,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { HomeLink } from '../../components/BackLink';
import { useSettingsStore } from '../../store/settingsStore';
import { toArabicDigits } from '../../utils/digits';
import { allSuspectsHeard, canOpenSolve, flowStep } from '../engine';
import { useDetectiveStore } from '../store';
import type { ChallengeMode } from '../types';
import { ClueRevealCard } from './ClueRevealCard';
import { DeductionPanel } from './DeductionPanel';
import { DetectiveAchievementToast } from './DetectiveAchievementToast';
import { DetectiveFailOverlay } from './DetectiveFailOverlay';
import { DetectiveWinOverlay } from './DetectiveWinOverlay';
import { InvestigationCards } from './InvestigationCards';
import { Notebook } from './Notebook';

const MODE_LABELS: Partial<Record<ChallengeMode, string>> = {
  timed: 'سباق الوقت',
  perfect: 'تحقيق مثالي',
  limited: 'أدلة محدودة',
  quick: 'محقق سريع',
  marathon: 'ماراثون',
  daily: 'لغز اليوم',
};

const STEPS = ['التهمة', 'المتهمون', 'الأدلة', 'الحل'] as const;

interface Props {
  daily?: boolean;
  challenge?: boolean;
}

export function DetectiveGame({ daily, challenge }: Props) {
  const { levelId, mode: modeParam } = useParams();

  const current = useDetectiveStore((s) => s.current);
  const play = useDetectiveStore((s) => s.play);
  const hintText = useDetectiveStore((s) => s.hintText);
  const hintStage = useDetectiveStore((s) => s.hintStage);
  const mode = useDetectiveStore((s) => s.mode);
  const status = useDetectiveStore((s) => s.status);
  const winInfo = useDetectiveStore((s) => s.winInfo);
  const failReason = useDetectiveStore((s) => s.failReason);
  const session = useDetectiveStore((s) => s.session);
  const feedback = useDetectiveStore((s) => s.feedback);
  const shake = useDetectiveStore((s) => s.shake);
  const startCase = useDetectiveStore((s) => s.startCase);
  const startDaily = useDetectiveStore((s) => s.startDaily);
  const startChallenge = useDetectiveStore((s) => s.startChallenge);
  const startMarathon = useDetectiveStore((s) => s.startMarathon);
  const requestHint = useDetectiveStore((s) => s.requestHint);
  const restart = useDetectiveStore((s) => s.restart);
  const tickTimer = useDetectiveStore((s) => s.tickTimer);
  const setNotebookOpen = useDetectiveStore((s) => s.setNotebookOpen);
  const openSolve = useDetectiveStore((s) => s.openSolve);
  const clearFeedback = useDetectiveStore((s) => s.clearFeedback);
  const keyProgress = useDetectiveStore((s) => s.keyProgress);

  const sfx = useSettingsStore((s) => s.sfx);
  const toggleSfx = useSettingsStore((s) => s.toggleSfx);

  useEffect(() => {
    if (daily) {
      startDaily();
      return;
    }
    if (challenge && modeParam) {
      if (modeParam === 'marathon') startMarathon();
      else if (
        modeParam === 'timed' ||
        modeParam === 'perfect' ||
        modeParam === 'limited' ||
        modeParam === 'quick'
      ) {
        startChallenge(modeParam);
      }
      return;
    }
    const idx = Number(levelId);
    if (Number.isFinite(idx)) startCase(idx);
  }, [daily, challenge, levelId, modeParam, startCase, startDaily, startChallenge, startMarathon]);

  useEffect(() => {
    const id = setInterval(() => tickTimer(), 500);
    return () => clearInterval(id);
  }, [tickTimer]);

  useEffect(() => {
    if (!feedback) return;
    const t = setTimeout(() => clearFeedback(), 2200);
    return () => clearTimeout(t);
  }, [feedback, clearFeedback]);

  if (!current || !play) {
    return (
      <section className="flex flex-col items-center gap-3 p-6">
        <p className="font-semibold text-ink-soft">جاري تحميل اللغز…</p>
        <Link to="/detective" className="font-bold text-indigo-700">
          رجوع
        </Link>
      </section>
    );
  }

  const hintsLeft = 3 - hintStage;
  const progress = keyProgress();
  const canSolve = canOpenSolve(current, play) && status === 'playing';
  const stepIndex = flowStep(current, play);
  const heardAll = allSuspectsHeard(current, play);

  return (
    <section
      className={[
        'flex w-full animate-[fadeIn_0.35s_ease-out] flex-col gap-2 pb-[7.5rem]',
        shake ? 'animate-[detShake_0.4s_ease]' : '',
      ].join(' ')}
    >
      <div className="rounded-2xl border border-white/70 bg-panel/90 p-2.5 shadow-[var(--shadow-panel)] backdrop-blur-md min-[761px]:rounded-[var(--radius-panel)] min-[761px]:p-3.5">
        <div className="mb-2 flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1 text-start">
            <p className="text-[0.8rem] font-bold text-indigo-700">
              {MODE_LABELS[mode] ?? 'لغز التحقيق'}
            </p>
            <h1 className="font-display text-[1.2rem] font-extrabold text-ink">
              {current.title}
            </h1>
          </div>
          <div className="flex shrink-0 gap-1.5">
            <button
              type="button"
              onClick={toggleSfx}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-sand-edge/45 bg-white/70 text-ink-soft"
              aria-label={sfx ? 'كتم الصوت' : 'تشغيل الصوت'}
            >
              {sfx ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button
              type="button"
              onClick={restart}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-sand-edge/45 bg-white/70 text-ink-soft"
              aria-label="إعادة"
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </div>

        <div className="mb-3 flex gap-1" aria-label="خطوات التحقيق">
          {STEPS.map((label, i) => (
            <div
              key={label}
              className={[
                'flex-1 rounded-xl px-0.5 py-2 text-center text-[0.72rem] font-bold leading-tight transition sm:text-[0.8rem]',
                i === stepIndex
                  ? 'bg-amber-200 text-amber-950'
                  : i < stepIndex
                    ? 'bg-leaf/20 text-leaf-deep'
                    : 'bg-white/60 text-ink-mute',
              ].join(' ')}
            >
              {label}
            </div>
          ))}
        </div>

        {mode === 'timed' && session?.remainingSec != null && (
          <p className="mb-2 text-center font-display text-[1.1rem] font-extrabold text-coral">
            ⏱ {toArabicDigits(session.remainingSec)} ث
          </p>
        )}

        <div className="mb-3 rounded-2xl border-2 border-amber-200/50 bg-amber-50/70 px-3.5 py-3 text-start">
          <p className="mb-1 text-[0.8rem] font-bold text-amber-800">التهمة</p>
          <p className="text-[1rem] font-semibold leading-relaxed text-ink">{current.scenario}</p>
        </div>

        {heardAll && (
          <div className="mb-3">
            <div className="mb-1 flex justify-between text-[0.85rem] font-bold text-ink-soft">
              <span>أدلة مهمة</span>
              <span>
                {toArabicDigits(progress.found)}/{toArabicDigits(progress.total)}
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-white/70">
              <div
                className="h-full rounded-full bg-linear-to-l from-amber-400 to-amber-500 transition-all duration-300"
                style={{
                  width: `${progress.total ? (100 * progress.found) / progress.total : 0}%`,
                }}
              />
            </div>
          </div>
        )}

        <InvestigationCards caseData={current} />

        {hintText && (
          <div className="mt-3 rounded-xl border border-sky-300/50 bg-sky-50/80 px-3 py-2.5 text-start text-[0.95rem] font-semibold text-sky-900">
            💡 {hintText}
          </div>
        )}

        {feedback && (
          <p className="mt-2 text-center text-[0.9rem] font-bold text-indigo-800">{feedback}</p>
        )}

        <div className="mt-3 flex flex-col gap-2">
          <Link
            to="/detective"
            className="block py-2 text-center text-[0.9rem] font-bold text-ink-mute"
          >
            القائمة
          </Link>
          <HomeLink />
        </div>
      </div>

      {/* Sticky bottom actions — always reachable on phones */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/50 bg-panel/95 px-3 pt-2.5 pb-[max(0.5rem,env(safe-area-inset-bottom,0px))] shadow-[0_-8px_24px_rgb(0_0_0/0.12)] backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[480px] flex-col gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={requestHint}
              disabled={hintsLeft <= 0 || !!session?.hintsDisabled || status !== 'playing'}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-2xl border-2 border-sky-300/50 bg-sky-50 px-3 font-display text-[0.95rem] font-bold text-sky-900 disabled:opacity-40"
            >
              <Lightbulb size={18} />
              تلميح ({toArabicDigits(hintsLeft)})
            </button>
            <button
              type="button"
              onClick={() => setNotebookOpen(true)}
              className="relative inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-2xl border-2 border-amber-300/50 bg-amber-50 px-3 font-display text-[0.95rem] font-bold text-amber-900"
            >
              <BookOpen size={18} />
              الدفتر
              {play.discovered.length > 0 && (
                <span className="absolute -end-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-indigo-600 px-1 text-[0.75rem] font-bold text-white">
                  {toArabicDigits(play.discovered.length)}
                </span>
              )}
            </button>
          </div>
          <button
            type="button"
            onClick={openSolve}
            disabled={!canSolve}
            className={[
              'flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-b from-amber-400 to-amber-600 px-[18px] font-display text-[1.12rem] font-bold text-white shadow-[0_4px_0_rgb(180_120_20)] transition hover:brightness-105 active:translate-y-[3px] disabled:opacity-40',
              canSolve ? 'animate-[detSolvePulse_1.2s_ease-in-out_infinite]' : '',
            ].join(' ')}
          >
            <Search size={22} />
            من فعلها؟
          </button>
        </div>
      </div>

      <Notebook caseData={current} />
      <DeductionPanel caseData={current} />
      <ClueRevealCard caseData={current} />
      {winInfo && <DetectiveWinOverlay />}
      {failReason && status === 'failed' && <DetectiveFailOverlay />}
      <DetectiveAchievementToast />
    </section>
  );
}
