import {
  Grid3x3,
  Lightbulb,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { BackIconLink, HomeIconLink } from '../../components/BackLink';
import { StarsRow } from '../../components/StarsRow';
import { useSettingsStore } from '../../store/settingsStore';
import { toArabicDigits } from '../../utils/digits';
import { getDailyDateKey } from '../daily';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '../levels';
import { usePatternStore } from '../store';
import type { ChallengeMode } from '../types';
import { useTileSize } from '../useTileSize';
import { ChoiceGrid } from './ChoiceGrid';
import { PatternAchievementToast } from './PatternAchievementToast';
import { PatternFailOverlay } from './PatternFailOverlay';
import { PatternWinOverlay } from './PatternWinOverlay';
import { SequenceRow } from './SequenceRow';

function Chip({
  label,
  children,
  valueClass = 'text-ink',
}: {
  label: string;
  children: ReactNode;
  valueClass?: string;
}) {
  return (
    <div className="flex flex-col gap-0.5 rounded-xl border border-sand-edge/45 bg-white/70 px-1 py-1 text-center min-[761px]:px-1.5 min-[761px]:py-2 [@media(max-height:500px)]:py-0.5">
      <span className="order-first text-[0.6rem] font-bold text-ink-mute min-[761px]:text-[0.68rem] [@media(max-height:500px)]:hidden">
        {label}
      </span>
      <strong
        className={`flex items-center justify-center font-display text-[0.95rem] font-extrabold leading-tight min-[761px]:text-[1.15rem] ${valueClass}`}
      >
        {children}
      </strong>
    </div>
  );
}

const MODE_LABELS: Partial<Record<ChallengeMode, string>> = {
  timed: 'سباق الوقت',
  perfect: 'جولة مثالية',
  nohint: 'بدون تلميح',
  mixed: 'مختلط',
  daily: 'لغز اليوم',
};

interface Props {
  daily?: boolean;
  challenge?: boolean;
}

export function PatternGame({ daily, challenge }: Props) {
  const { levelId, mode: modeParam } = useParams();
  const navigate = useNavigate();

  const puzzle = usePatternStore((s) => s.puzzle);
  const choices = usePatternStore((s) => s.choices);
  const mistakes = usePatternStore((s) => s.mistakes);
  const wrongPicks = usePatternStore((s) => s.wrongPicks);
  const eliminated = usePatternStore((s) => s.eliminated);
  const hintsUsed = usePatternStore((s) => s.hintsUsed);
  const hintText = usePatternStore((s) => s.hintText);
  const hintStage = usePatternStore((s) => s.hintStage);
  const mode = usePatternStore((s) => s.mode);
  const status = usePatternStore((s) => s.status);
  const winInfo = usePatternStore((s) => s.winInfo);
  const failReason = usePatternStore((s) => s.failReason);
  const starsMap = usePatternStore((s) => s.stars);
  const session = usePatternStore((s) => s.session);
  const elapsedSec = usePatternStore((s) => s.elapsedSec);
  const startLevel = usePatternStore((s) => s.startLevel);
  const startDaily = usePatternStore((s) => s.startDaily);
  const startChallenge = usePatternStore((s) => s.startChallenge);
  const selectAnswer = usePatternStore((s) => s.selectAnswer);
  const requestHint = usePatternStore((s) => s.requestHint);
  const restart = usePatternStore((s) => s.restart);
  const tickTimer = usePatternStore((s) => s.tickTimer);
  const isUnlocked = usePatternStore((s) => s.isUnlocked);
  const sfx = useSettingsStore((s) => s.sfx);
  const toggleSfx = useSettingsStore((s) => s.toggleSfx);

  useEffect(() => {
    if (daily) {
      const todayId = `daily-${getDailyDateKey()}`;
      if (!puzzle || puzzle.id !== todayId || mode !== 'daily') {
        startDaily();
      }
      return;
    }

    if (challenge) {
      const allowed = ['timed', 'perfect', 'nohint', 'mixed'] as const;
      type ChallengeOnly = (typeof allowed)[number];
      const m = modeParam as ChallengeMode | undefined;
      if (!m || !(allowed as readonly string[]).includes(m)) {
        navigate('/patterns', { replace: true });
        return;
      }
      const challengeMode = m as ChallengeOnly;
      if (!session || session.mode !== challengeMode || !puzzle) {
        startChallenge(challengeMode);
      }
      return;
    }

    const idx = Number(levelId);
    if (!Number.isFinite(idx) || idx < 0) {
      navigate('/patterns/levels', { replace: true });
      return;
    }
    if (!isUnlocked(idx)) {
      navigate('/patterns/levels', { replace: true });
      return;
    }
    if (!puzzle || puzzle.index !== idx || mode !== 'normal') {
      startLevel(idx);
    }
  }, [
    daily,
    challenge,
    levelId,
    modeParam,
    puzzle,
    mode,
    session,
    startLevel,
    startDaily,
    startChallenge,
    isUnlocked,
    navigate,
  ]);

  useEffect(() => {
    if (status !== 'playing') return;
    const id = window.setInterval(() => tickTimer(), 250);
    return () => window.clearInterval(id);
  }, [status, tickTimer, mode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (status !== 'playing') return;
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        restart();
      }
      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        requestHint();
      }
      const num = Number(e.key);
      if (num >= 1 && num <= choices.length) {
        e.preventDefault();
        const pick = choices[num - 1];
        if (pick) selectAnswer(pick);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [status, restart, requestHint, choices, selectAnswer]);

  const middleRef = useRef<HTMLDivElement>(null);
  const tileSize = useTileSize(middleRef, choices.length);

  if (!puzzle) {
    return (
      <section className="flex animate-[fadeIn_0.45s_ease-out] flex-col gap-3 p-6 text-center">
        <p className="font-semibold text-ink-soft">جاري تحميل اللغز…</p>
      </section>
    );
  }

  const starRating = puzzle.index >= 0 ? starsMap[String(puzzle.index)] || 0 : 0;
  const title =
    mode === 'daily'
      ? 'لغز اليوم'
      : session
        ? MODE_LABELS[mode] || 'تحدي'
        : `المرحلة ${toArabicDigits(puzzle.index + 1)}`;

  const hintsLeft = Math.max(
    0,
    puzzle.hints.length + 1 - hintStage,
  );
  const hintsDisabled = !!session?.hintsDisabled || hintsLeft <= 0;
  const disabled = status !== 'playing';

  const iconBtn =
    'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition active:translate-y-[2px] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-400/45';
  const actionBtn =
    'rounded-xl px-3.5 py-2.5 font-display text-[0.95rem] font-bold transition active:translate-y-[3px] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-400/45';

  return (
    <section
      data-fit-screen
      className="flex h-full max-h-full w-full animate-[fadeIn_0.45s_ease-out] flex-col gap-1.5 overflow-hidden min-[761px]:h-auto min-[761px]:max-h-none min-[761px]:gap-3 min-[761px]:overflow-visible [@media(max-height:500px)]:grid [@media(max-height:500px)]:grid-cols-[minmax(0,1fr)_auto] [@media(max-height:500px)]:grid-rows-[auto_minmax(0,1fr)] [@media(max-height:500px)]:gap-1.5"
    >
      {winInfo && status === 'solved' && <PatternWinOverlay />}
      {failReason && status === 'failed' && <PatternFailOverlay />}
      <PatternAchievementToast />

      <div className="shrink-0 rounded-2xl border border-white/70 bg-panel/90 px-3 py-2 shadow-[var(--shadow-panel)] backdrop-blur-md min-[761px]:rounded-[var(--radius-panel)] min-[761px]:px-4 min-[761px]:py-3.5 [@media(max-height:500px)]:col-start-2 [@media(max-height:500px)]:row-start-1">
        <div className="mb-1.5 flex items-center justify-between gap-2 min-[761px]:mb-2.5">
          <BackIconLink
            to={daily || session ? '/patterns' : '/patterns/levels'}
          />
          <div className="text-center">
            <div className="font-display text-[1.05rem] font-extrabold text-ink min-[761px]:text-[1.15rem]">
              {title}
            </div>
            <div className="text-[0.72rem] font-bold text-ink-mute">
              {DIFFICULTY_LABELS[puzzle.difficulty]} · {CATEGORY_LABELS[puzzle.category]}
              {MODE_LABELS[mode] && mode !== 'daily' ? ` · ${MODE_LABELS[mode]}` : ''}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <HomeIconLink />
            <button
              type="button"
              onClick={toggleSfx}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sand-edge/45 bg-white/70 text-ink-soft"
              aria-label={sfx ? 'كتم الصوت' : 'تشغيل الصوت'}
            >
              {sfx ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-1 min-[761px]:gap-2">
          <Chip label="أخطاء" valueClass="text-coral">
            {toArabicDigits(mistakes)}
          </Chip>
          <Chip label={mode === 'timed' ? 'الوقت' : 'تلميحات'} valueClass="text-sky-700">
            {mode === 'timed'
              ? toArabicDigits(session?.remainingSec ?? 0)
              : toArabicDigits(hintsUsed)}
          </Chip>
          <Chip label={session ? 'النقاط' : 'الوقت'} valueClass="text-leaf">
            {session ? toArabicDigits(session.score) : toArabicDigits(elapsedSec)}
          </Chip>
          <Chip label="النجوم">
            <StarsRow count={starRating} size={15} />
          </Chip>
        </div>
      </div>

      <div
        ref={middleRef}
        className="flex min-h-0 flex-1 flex-col items-center justify-start gap-3 overflow-y-auto overscroll-contain px-1 py-1 min-[761px]:justify-center min-[761px]:gap-4 [@media(max-height:500px)]:col-start-1 [@media(max-height:500px)]:row-span-2 [@media(max-height:500px)]:row-start-1"
      >
        <div className="w-full rounded-2xl border border-sky-200/50 bg-white/70 px-3 py-3 shadow-[0_3px_0_rgb(56_140_180/0.1)] min-[761px]:py-4">
          <p className="mb-2 text-center text-[0.85rem] font-bold text-ink-soft min-[761px]:mb-3">
            ما العنصر التالي؟
          </p>
          <SequenceRow sequence={puzzle.sequence} tileSize={tileSize} />
        </div>

        {hintText && (
          <div className="w-full max-w-[360px] animate-[popIn_0.3s_var(--ease-spring)] rounded-xl border border-sky-300/50 bg-sky-50 px-3.5 py-2.5 text-center text-[0.9rem] font-semibold text-sky-900">
            💡 {hintText}
          </div>
        )}

        <ChoiceGrid
          choices={choices}
          wrongPicks={wrongPicks}
          eliminated={eliminated}
          disabled={disabled}
          onSelect={selectAnswer}
          tileSize={tileSize}
        />
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/70 bg-panel/90 px-3 py-2 shadow-[var(--shadow-panel)] backdrop-blur-md min-[761px]:rounded-[var(--radius-panel)] min-[761px]:py-2.5 [@media(max-height:500px)]:col-start-2 [@media(max-height:500px)]:row-start-2 [@media(max-height:500px)]:flex-col">
        <button
          type="button"
          onClick={requestHint}
          disabled={disabled || hintsDisabled}
          className={`${actionBtn} inline-flex min-h-11 items-center gap-1.5 border border-sky-300/50 bg-sky-50 text-sky-800 shadow-[0_3px_0_rgb(56_140_180/0.15)] disabled:opacity-45`}
        >
          <Lightbulb size={16} strokeWidth={2.5} aria-hidden />
          تلميح
          {!session?.hintsDisabled ? ` (${toArabicDigits(hintsLeft)})` : ''}
        </button>
        <button
          type="button"
          onClick={restart}
          className={`${iconBtn} bg-linear-to-b from-[#ff8f8f] to-coral text-white shadow-[0_3px_0_var(--color-coral-deep)]`}
          aria-label="إعادة"
        >
          <RotateCcw size={18} strokeWidth={2.5} />
        </button>
        <Link
          to={session ? '/patterns' : '/patterns/levels'}
          className={`${iconBtn} bg-linear-to-b from-leaf-soft to-leaf text-white shadow-[0_3px_0_var(--color-leaf-deep)]`}
          aria-label={session ? 'القائمة' : 'المراحل'}
        >
          <Grid3x3 size={18} strokeWidth={2.5} />
        </Link>
      </div>
    </section>
  );
}
