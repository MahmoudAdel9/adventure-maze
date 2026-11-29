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
import { AchievementToaster } from '@/components/AchievementToaster';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useSettingsStore } from '../../store/settingsStore';
import { toArabicDigits } from '../../utils/digits';
import { BackIconLink, HomeIconLink } from '../../components/BackLink';
import { StarsRow } from '../../components/StarsRow';
import { getDailyDateKey } from '../daily';
import { DIFFICULTY_LABELS } from '../levels';
import { useUnblockStore } from '../store';
import type { ChallengeMode } from '../types';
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
    <Badge
      variant="stat"
      className="h-auto w-full flex-col gap-0.5 rounded-xl border-sand-edge/45 px-1 py-1 text-center min-[761px]:px-1.5 min-[761px]:py-2 [@media(max-height:500px)]:py-0.5"
    >
      <span className="order-first text-[0.6rem] font-bold text-ink-mute min-[761px]:text-[0.68rem] [@media(max-height:500px)]:hidden">
        {label}
      </span>
      <strong
        className={`flex items-center justify-center font-display text-[0.95rem] font-extrabold leading-tight min-[761px]:text-[1.15rem] ${valueClass}`}
      >
        {children}
      </strong>
    </Badge>
  );
}

const MODE_LABELS: Record<ChallengeMode, string> = {
  normal: '',
  limited: 'حركات قليلة',
  perfect: 'حل مظبوط',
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
  const toastAchievements = useUnblockStore((s) => s.toastAchievements);
  const clearToasts = useUnblockStore((s) => s.clearToasts);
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
        <p className="font-semibold text-ink-soft">ثواني واللغز يفتح…</p>
      </section>
    );
  }

  const bestScore = level.index >= 0 ? best[String(level.index)] : undefined;
  const starRating = level.index >= 0 ? starsMap[String(level.index)] || 0 : 0;
  const title =
    mode === 'daily'
      ? 'لغز اليوم'
      : `المرحلة ${toArabicDigits(level.index + 1)}`;

  const disabled = status !== 'playing' || escaping;

  return (
    <section
      data-fit-screen
      className="flex h-full max-h-full w-full animate-[fadeIn_0.45s_ease-out] flex-col gap-1.5 overflow-hidden min-[761px]:h-auto min-[761px]:max-h-none min-[761px]:gap-3 min-[761px]:overflow-visible [@media(max-height:500px)]:grid [@media(max-height:500px)]:grid-cols-[minmax(0,1fr)_auto] [@media(max-height:500px)]:grid-rows-[auto_minmax(0,1fr)] [@media(max-height:500px)]:gap-1.5"
    >
      {winInfo && status === 'won' && <UnblockWinOverlay />}
      {failReason && status === 'failed' && <UnblockFailOverlay />}
      <AchievementToaster titles={toastAchievements} onClear={clearToasts} />

      <Card className="shrink-0 rounded-2xl min-[761px]:rounded-[var(--radius-panel)] [@media(max-height:500px)]:col-start-2 [@media(max-height:500px)]:row-start-1">
        <CardContent className="px-3 py-2 min-[761px]:px-4 min-[761px]:py-3.5">
          <div className="mb-1.5 flex items-center justify-between gap-2 min-[761px]:mb-2.5">
            <BackIconLink
              to={mode === 'normal' ? '/unblock/levels' : '/unblock'}
            />
            <div className="text-center">
              <div className="font-display text-[1.05rem] font-extrabold text-ink min-[761px]:text-[1.15rem]">
                {title}
              </div>
              <div className="text-[0.72rem] font-bold text-ink-mute">
                {DIFFICULTY_LABELS[level.difficulty]}
                {MODE_LABELS[mode] ? ` · ${MODE_LABELS[mode]}` : ''}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <HomeIconLink />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={toggleSfx}
                className="border border-sand-edge/45 bg-white/70"
                aria-label={sfx ? 'اطفي الصوت' : 'شغّل الصوت'}
              >
                {sfx ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-1 min-[761px]:gap-2">
            <Chip label="الحركات" valueClass="text-accent">
              {toArabicDigits(moves)}
            </Chip>
            <Chip
              label={mode === 'limited' ? 'الحد' : 'الهدف'}
              valueClass="text-leaf"
            >
              {toArabicDigits(mode === 'limited' ? level.moveLimit : level.minMoves)}
            </Chip>
            <Chip label={mode === 'timed' ? 'الوقت' : 'الأحسن'}>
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
        </CardContent>
      </Card>

      <div className="flex min-h-0 flex-1 items-center justify-center px-1 [@media(max-height:500px)]:col-start-1 [@media(max-height:500px)]:row-span-2 [@media(max-height:500px)]:row-start-1">
        <UnblockBoard
          board={board}
          hint={hint}
          escaping={escaping}
          disabled={disabled}
          onMove={move}
        />
      </div>

      <Card className="shrink-0 rounded-2xl min-[761px]:rounded-[var(--radius-panel)] [@media(max-height:500px)]:col-start-2 [@media(max-height:500px)]:row-start-2">
        <CardContent className="flex flex-wrap items-center justify-center gap-2 px-3 py-2 min-[761px]:py-2.5 [@media(max-height:500px)]:flex-col">
          <Button
            type="button"
            onClick={requestHint}
            disabled={disabled || hintsLeft <= 0}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-sky-300/50 bg-sky-50 px-3.5 py-2.5 text-[0.95rem] text-sky-800 shadow-[0_3px_0_rgb(56_140_180/0.15)] hover:brightness-105 active:translate-y-[3px] disabled:opacity-45"
          >
            <Lightbulb size={16} strokeWidth={2.5} aria-hidden />
            تلميح ({toArabicDigits(hintsLeft)})
          </Button>
          <Button
            type="button"
            variant="soft"
            size="icon"
            onClick={undo}
            disabled={disabled}
            aria-label="رجّع"
          >
            <Undo2 size={18} strokeWidth={2.5} />
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="icon"
            onClick={restart}
            className="bg-linear-to-b from-[#ff8f8f] to-coral shadow-[0_3px_0_var(--color-coral-deep)]"
            aria-label="من الأول"
          >
            <RotateCcw size={18} strokeWidth={2.5} />
          </Button>
          <Button
            asChild
            size="icon"
            className="border-transparent bg-linear-to-b from-leaf-soft to-leaf text-white shadow-[0_3px_0_var(--color-leaf-deep)] hover:brightness-105"
            aria-label="المراحل"
          >
            <Link to="/unblock/levels">
              <Grid3x3 size={18} strokeWidth={2.5} />
            </Link>
          </Button>
        </CardContent>
      </Card>

      <p className="hidden text-center text-[0.72rem] font-semibold text-ink-mute opacity-90 min-[761px]:block">
        اسحب المكعب · الأسهم بعد ما تختاره · Z رجّع · R من الأول · H تلميح
      </p>
    </section>
  );
}