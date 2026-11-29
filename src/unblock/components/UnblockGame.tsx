import {
  Grid3x3,
  Lightbulb,
  RotateCcw,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useSettingsStore } from '../../store/settingsStore';
import { toArabicDigits } from '../../utils/digits';
import { BackIconLink, HomeIconLink } from '../../components/BackLink';
import { StarsRow } from '../../components/StarsRow';
import { getDailyDateKey } from '../daily';
import { DIFFICULTY_LABELS } from '../levels';
import { useUnblockStore } from '../store';
import type { ChallengeMode } from '../types';
import { AchievementToast } from './AchievementToast';
import { UnblockBoard } from './UnblockBoard';
import { UnblockFailOverlay } from './UnblockFailOverlay';
import { UnblockWinOverlay } from './UnblockWinOverlay';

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
    <div className="flex flex-col gap-0.5 rounded-xl border border-sand-edge/45 bg-white/70 px-1.5 py-2 text-center max-[760px]:px-1 max-[760px]:py-1">
      <span className="order-first text-[0.68rem] font-bold text-ink-mute max-[760px]:text-[0.6rem]">
        {label}
      </span>
      <strong
        className={`flex items-center justify-center font-display text-[1.15rem] font-extrabold leading-tight max-[760px]:text-[0.95rem] ${valueClass}`}
      >
        {children}
      </strong>
    </div>
  );
}

const MODE_LABELS: Record<ChallengeMode, string> = {
  normal: '',
  limited: 'محدود الحركات',
  perfect: 'حل مثالي',
  timed: 'سباق الوقت',
  daily: 'لغز اليوم',
};

interface Props {
  daily?: boolean;
}

export function UnblockGame({ daily }: Props) {
  const { levelId, mode: modeParam } = useParams();
  const navigate = useNavigate();

  const level = useUnblockStore((s) => s.level);
  const board = useUnblockStore((s) => s.board);
  const moves = useUnblockStore((s) => s.moves);
  const hintsLeft = useUnblockStore((s) => s.hintsLeft);
  const hint = useUnblockStore((s) => s.hint);
  const mode = useUnblockStore((s) => s.mode);
  const remainingSec = useUnblockStore((s) => s.remainingSec);
  const status = useUnblockStore((s) => s.status);
  const escaping = useUnblockStore((s) => s.escaping);
  const winInfo = useUnblockStore((s) => s.winInfo);
  const failReason = useUnblockStore((s) => s.failReason);
  const best = useUnblockStore((s) => s.best);
  const starsMap = useUnblockStore((s) => s.stars);
  const startLevel = useUnblockStore((s) => s.startLevel);
  const startDaily = useUnblockStore((s) => s.startDaily);
  const move = useUnblockStore((s) => s.move);
  const undo = useUnblockStore((s) => s.undo);
  const restart = useUnblockStore((s) => s.restart);
  const requestHint = useUnblockStore((s) => s.requestHint);
  const tickTimer = useUnblockStore((s) => s.tickTimer);
  const isUnlocked = useUnblockStore((s) => s.isUnlocked);
  const sfx = useSettingsStore((s) => s.sfx);
  const toggleSfx = useSettingsStore((s) => s.toggleSfx);

  useEffect(() => {
    if (daily) {
      const todayId = `daily-${getDailyDateKey()}`;
      if (!level || level.id !== todayId || mode !== 'daily') {
        startDaily();
      }
      return;
    }
    const idx = Number(levelId);
    const m = (modeParam as ChallengeMode | undefined) || 'normal';
    const allowed: ChallengeMode[] = ['normal', 'limited', 'perfect', 'timed'];
    const challenge = allowed.includes(m) ? m : 'normal';
    if (!Number.isFinite(idx) || idx < 0) {
      navigate('/unblock/levels', { replace: true });
      return;
    }
    if (!isUnlocked(idx)) {
      navigate('/unblock/levels', { replace: true });
      return;
    }
    if (!level || level.index !== idx || mode !== challenge) {
      startLevel(idx, challenge);
    }
  }, [daily, levelId, modeParam, level, mode, startLevel, startDaily, isUnlocked, navigate]);

  useEffect(() => {
    if (mode !== 'timed' || status !== 'playing') return;
    const id = window.setInterval(() => tickTimer(), 250);
    return () => window.clearInterval(id);
  }, [mode, status, tickTimer]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (status === 'won' || status === 'failed') return;
      if (e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        undo();
      }
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        restart();
      }
      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        requestHint();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [status, undo, restart, requestHint]);

  if (!level || !board) {
    return (
      <section className="flex animate-[fadeIn_0.45s_ease-out] flex-col gap-3 p-6 text-center">
        <p className="font-semibold text-ink-soft">جاري تحميل اللغز…</p>
      </section>
    );
  }

  const bestScore = level.index >= 0 ? best[String(level.index)] : undefined;
  const starRating = level.index >= 0 ? starsMap[String(level.index)] || 0 : 0;
  const title =
    mode === 'daily'
      ? 'لغز اليوم'
      : `المرحلة ${toArabicDigits(level.index + 1)}`;

  const iconBtn =
    'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition active:translate-y-[2px] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent/45';
  const actionBtn =
    'rounded-xl px-3.5 py-2.5 font-display text-[0.95rem] font-bold transition active:translate-y-[3px] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent/45';

  const disabled = status !== 'playing' || escaping;

  return (
    <section
      data-game-screen
      className="flex w-full animate-[fadeIn_0.45s_ease-out] flex-col gap-2 max-[760px]:h-[calc(100dvh-24px)] max-[760px]:max-h-[calc(100dvh-24px)] max-[760px]:gap-1.5 max-[760px]:overflow-hidden min-[761px]:gap-3"
    >
      {winInfo && status === 'won' && <UnblockWinOverlay />}
      {failReason && status === 'failed' && <UnblockFailOverlay />}
      <AchievementToast />

      <div className="shrink-0 rounded-[var(--radius-panel)] border border-white/70 bg-panel/90 px-4 py-3.5 shadow-[var(--shadow-panel)] backdrop-blur-md max-[760px]:rounded-2xl max-[760px]:px-3 max-[760px]:py-2">
        <div className="mb-2.5 flex items-center justify-between gap-2 max-[760px]:mb-1.5">
          <BackIconLink
            to={mode === 'normal' ? '/unblock/levels' : '/unblock'}
          />
          <div className="text-center">
            <div className="font-display text-[1.15rem] font-extrabold text-ink max-[760px]:text-[1.05rem]">
              {title}
            </div>
            <div className="text-[0.72rem] font-bold text-ink-mute">
              {DIFFICULTY_LABELS[level.difficulty]}
              {MODE_LABELS[mode] ? ` · ${MODE_LABELS[mode]}` : ''}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <HomeIconLink />
            <button
              type="button"
              onClick={toggleSfx}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sand-edge/45 bg-white/70 text-ink-soft max-[760px]:h-10 max-[760px]:w-10"
              aria-label={sfx ? 'كتم الصوت' : 'تشغيل الصوت'}
            >
              {sfx ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-2 max-[760px]:gap-1">
          <Chip label="الحركات" valueClass="text-accent">
            {toArabicDigits(moves)}
          </Chip>
          <Chip
            label={mode === 'limited' ? 'الحد' : 'الهدف'}
            valueClass="text-leaf"
          >
            {toArabicDigits(mode === 'limited' ? level.moveLimit : level.minMoves)}
          </Chip>
          <Chip label={mode === 'timed' ? 'الوقت' : 'الأفضل'}>
            {mode === 'timed'
              ? toArabicDigits(remainingSec ?? 0)
              : bestScore != null
                ? toArabicDigits(bestScore)
                : '—'}
          </Chip>
          <Chip label="النجوم">
            <StarsRow count={starRating} size={15} />
          </Chip>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 items-center justify-center px-1">
        <UnblockBoard
          board={board}
          hint={hint}
          escaping={escaping}
          disabled={disabled}
          onMove={move}
        />
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-center gap-2 rounded-[var(--radius-panel)] border border-white/70 bg-panel/90 px-3 py-2.5 shadow-[var(--shadow-panel)] backdrop-blur-md max-[760px]:rounded-2xl">
        <button
          type="button"
          onClick={requestHint}
          disabled={disabled || hintsLeft <= 0}
          className={`${actionBtn} inline-flex items-center gap-1.5 border border-sky-300/50 bg-sky-50 text-sky-800 shadow-[0_3px_0_rgb(56_140_180/0.15)] disabled:opacity-45`}
        >
          <Lightbulb size={16} strokeWidth={2.5} aria-hidden />
          تلميح ({toArabicDigits(hintsLeft)})
        </button>
        <button
          type="button"
          onClick={undo}
          disabled={disabled}
          className={`${iconBtn} border border-[rgb(120_150_120/0.25)] bg-white/72 text-ink shadow-[0_3px_0_rgb(80_110_80/0.12)]`}
          aria-label="تراجع"
        >
          <Undo2 size={18} strokeWidth={2.5} />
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
          to="/unblock/levels"
          className={`${iconBtn} bg-linear-to-b from-leaf-soft to-leaf text-white shadow-[0_3px_0_var(--color-leaf-deep)]`}
          aria-label="المراحل"
        >
          <Grid3x3 size={18} strokeWidth={2.5} />
        </Link>
      </div>

      <p className="hidden text-center text-[0.72rem] font-semibold text-ink-mute opacity-90 min-[761px]:block">
        اسحب المكعب · الأسهم بعد التحديد · Z تراجع · R إعادة · H تلميح
      </p>
    </section>
  );
}
