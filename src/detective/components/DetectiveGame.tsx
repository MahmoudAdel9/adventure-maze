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
import { AchievementToaster } from '@/components/AchievementToaster';
import { HomeLink } from '@/components/BackLink';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useSettingsStore } from '@/store/settingsStore';
import { toArabicDigits } from '@/utils/digits';
import { allSuspectsHeard, canOpenSolve, flowStep } from '../engine';
import { useDetectiveStore } from '../store';
import type { ChallengeMode } from '../types';
import { ClueRevealCard } from './ClueRevealCard';
import { DeductionPanel } from './DeductionPanel';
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

const AMBER_SOLVE =
  'bg-linear-to-b from-amber-400 to-amber-600 shadow-[0_4px_0_rgb(180_120_20)] hover:brightness-105 active:shadow-[0_1px_0_rgb(180_120_20)]';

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
  const toastAchievements = useDetectiveStore((s) => s.toastAchievements);
  const clearToasts = useDetectiveStore((s) => s.clearToasts);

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
  const progressPct = progress.total ? (100 * progress.found) / progress.total : 0;

  return (
    <section
      className={[
        'flex w-full animate-[fadeIn_0.35s_ease-out] flex-col gap-2 pb-[7.5rem]',
        shake ? 'animate-[detShake_0.4s_ease]' : '',
      ].join(' ')}
    >
      <Card className="rounded-2xl p-2.5 min-[761px]:rounded-[var(--radius-panel)] min-[761px]:p-3.5">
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
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleSfx}
              aria-label={sfx ? 'كتم الصوت' : 'تشغيل الصوت'}
            >
              {sfx ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={restart}
              aria-label="إعادة"
            >
              <RotateCcw size={18} />
            </Button>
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
            <Progress
              value={progressPct}
              className="h-3 bg-white/70 [&_[data-slot=progress-indicator]]:bg-linear-to-l [&_[data-slot=progress-indicator]]:from-amber-400 [&_[data-slot=progress-indicator]]:to-amber-500"
            />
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
          <Button asChild variant="ghost" className="w-full py-2 text-[0.9rem] text-ink-mute hover:bg-transparent">
            <Link to="/detective">القائمة</Link>
          </Button>
          <HomeLink />
        </div>
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/50 bg-panel/95 px-3 pt-2.5 pb-[max(0.5rem,env(safe-area-inset-bottom,0px))] shadow-[0_-8px_24px_rgb(0_0_0/0.12)] backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[480px] flex-col gap-2">
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={requestHint}
              disabled={hintsLeft <= 0 || !!session?.hintsDisabled || status !== 'playing'}
              className="h-auto min-h-[48px] flex-1 gap-1.5 rounded-2xl border-2 border-sky-300/50 bg-sky-50 px-3 text-[0.95rem] font-bold text-sky-900 shadow-none hover:bg-sky-50/90"
            >
              <Lightbulb size={18} />
              تلميح ({toArabicDigits(hintsLeft)})
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setNotebookOpen(true)}
              className="relative h-auto min-h-[48px] flex-1 gap-1.5 rounded-2xl border-2 border-amber-300/50 bg-amber-50 px-3 text-[0.95rem] font-bold text-amber-900 shadow-none hover:bg-amber-50/90"
            >
              <BookOpen size={18} />
              الدفتر
              {play.discovered.length > 0 && (
                <span className="absolute -end-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-indigo-600 px-1 text-[0.75rem] font-bold text-white">
                  {toArabicDigits(play.discovered.length)}
                </span>
              )}
            </Button>
          </div>
          <Button
            type="button"
            onClick={openSolve}
            disabled={!canSolve}
            className={[
              'min-h-[52px] w-full gap-2',
              AMBER_SOLVE,
              canSolve ? 'animate-[detSolvePulse_1.2s_ease-in-out_infinite]' : '',
            ].join(' ')}
          >
            <Search size={22} />
            من فعلها؟
          </Button>
        </div>
      </div>

      <Notebook caseData={current} />
      <DeductionPanel caseData={current} />
      <ClueRevealCard caseData={current} />
      {winInfo && <DetectiveWinOverlay />}
      {failReason && status === 'failed' && <DetectiveFailOverlay />}
      <AchievementToaster titles={toastAchievements} onClear={clearToasts} />
    </section>
  );
}