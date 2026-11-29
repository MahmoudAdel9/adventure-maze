import { FlaskConical, Lightbulb, RotateCcw, Undo2, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { AchievementToaster } from '@/components/AchievementToaster';
import { BackIconLink, HomeIconLink } from '@/components/BackLink';
import { Overlay } from '@/components/Overlay';
import { StarsRow } from '@/components/StarsRow';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useSettingsStore } from '@/store/settingsStore';
import { toArabicDigits } from '@/utils/digits';
import { useWaterSortStore } from '../store';
import { DIFFICULTY_LABELS, MODE_LABELS } from '../theme';
import type { ChallengeMode } from '../types';
import { BottleBoard } from './BottleBoard';
import { WaterSortFailOverlay } from './WaterSortFailOverlay';
import { WaterSortWinOverlay } from './WaterSortWinOverlay';

function Chip({
  label,
  children,
  valueClass = '',
}: {
  label: string;
  children: ReactNode;
  valueClass?: string;
}) {
  return (
    <div className="rounded-xl border border-sand-edge/45 bg-white/70 px-1.5 py-1.5 text-center">
      <div className="text-[0.65rem] font-bold text-ink-mute">{label}</div>
      <div className={`font-display text-[1rem] font-extrabold text-ink ${valueClass}`}>
        {children}
      </div>
    </div>
  );
}

interface Props {
  daily?: boolean;
}

export function WaterSortGame({ daily }: Props) {
  const { levelId, mode: modeParam } = useParams();
  const navigate = useNavigate();

  const level = useWaterSortStore((s) => s.level);
  const puzzle = useWaterSortStore((s) => s.puzzle);
  const moves = useWaterSortStore((s) => s.moves);
  const selected = useWaterSortStore((s) => s.selected);
  const pendingPour = useWaterSortStore((s) => s.pendingPour);
  const hint = useWaterSortStore((s) => s.hint);
  const hintsLeft = useWaterSortStore((s) => s.hintsLeft);
  const extraLeft = useWaterSortStore((s) => s.extraLeft);
  const mode = useWaterSortStore((s) => s.mode);
  const status = useWaterSortStore((s) => s.status);
  const winInfo = useWaterSortStore((s) => s.winInfo);
  const failReason = useWaterSortStore((s) => s.failReason);
  const remainingSec = useWaterSortStore((s) => s.remainingSec);
  const shake = useWaterSortStore((s) => s.shake);
  const completedFlash = useWaterSortStore((s) => s.completedFlash);
  const best = useWaterSortStore((s) => s.best);
  const starsMap = useWaterSortStore((s) => s.stars);
  const toastAchievements = useWaterSortStore((s) => s.toastAchievements);

  const startLevel = useWaterSortStore((s) => s.startLevel);
  const startDaily = useWaterSortStore((s) => s.startDaily);
  const tapBottle = useWaterSortStore((s) => s.tapBottle);
  const finishPour = useWaterSortStore((s) => s.finishPour);
  const undo = useWaterSortStore((s) => s.undo);
  const restart = useWaterSortStore((s) => s.restart);
  const addExtraBottle = useWaterSortStore((s) => s.addExtraBottle);
  const requestHint = useWaterSortStore((s) => s.requestHint);
  const tickTimer = useWaterSortStore((s) => s.tickTimer);
  const clearToasts = useWaterSortStore((s) => s.clearToasts);
  const clearShake = useWaterSortStore((s) => s.clearShake);
  const isUnlocked = useWaterSortStore((s) => s.isUnlocked);

  const sfx = useSettingsStore((s) => s.sfx);
  const toggleSfx = useSettingsStore((s) => s.toggleSfx);

  const [confirmRestart, setConfirmRestart] = useState(false);

  useEffect(() => {
    if (daily) {
      startDaily();
      return;
    }
    const idx = Number(levelId);
    const m = (modeParam as ChallengeMode | undefined) || 'normal';
    const allowed: ChallengeMode[] = [
      'normal',
      'limited',
      'perfect',
      'noUndo',
      'noExtra',
      'timed',
    ];
    const challenge = allowed.includes(m) ? m : 'normal';
    if (!Number.isFinite(idx) || idx < 0) {
      navigate('/watersort/levels', { replace: true });
      return;
    }
    if (challenge === 'normal' && !isUnlocked(idx)) {
      navigate('/watersort/levels', { replace: true });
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

  const askRestart = useCallback(() => {
    if (moves >= 3) setConfirmRestart(true);
    else restart();
  }, [moves, restart]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (status === 'won' || status === 'failed' || pendingPour) return;
      if (e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        undo();
      }
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        askRestart();
      }
      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        requestHint();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [status, pendingPour, undo, askRestart, requestHint]);

  const onPourDone = useCallback(() => {
    finishPour();
  }, [finishPour]);

  if (!level || !puzzle) {
    return (
      <section className="flex animate-[fadeIn_0.45s_ease-out] flex-col gap-3 p-6 text-center">
        <p className="font-semibold text-ink-soft">جاري تحميل اللغز…</p>
        <Link to="/watersort" className="font-bold text-teal-700">
          رجوع
        </Link>
      </section>
    );
  }

  const bestScore = level.index >= 0 ? best[String(level.index)] : undefined;
  const starRating = level.index >= 0 ? starsMap[String(level.index)] || 0 : 0;
  const title =
    mode === 'daily' ? 'لغز اليوم' : `المرحلة ${toArabicDigits(level.index + 1)}`;
  const disabled = status !== 'playing';
  const showUndo = mode !== 'noUndo';
  const showExtra = mode !== 'noExtra';

  return (
    <section
      data-fit-screen
      className="flex h-full max-h-full w-full animate-[fadeIn_0.45s_ease-out] flex-col gap-1.5 overflow-hidden pb-[max(0.25rem,env(safe-area-inset-bottom,0px))] min-[761px]:h-auto min-[761px]:max-h-none min-[761px]:gap-3 min-[761px]:overflow-visible [@media(max-height:500px)]:grid [@media(max-height:500px)]:grid-cols-[minmax(0,1fr)_auto] [@media(max-height:500px)]:grid-rows-[auto_minmax(0,1fr)] [@media(max-height:500px)]:gap-1.5"
    >
      {winInfo && status === 'won' && <WaterSortWinOverlay />}
      {failReason && status === 'failed' && <WaterSortFailOverlay />}
      <AchievementToaster titles={toastAchievements} onClear={clearToasts} />

      {confirmRestart && (
        <Overlay
          labelledBy="ws-restart-title"
          tone="watersort"
          onBackdropClick={() => setConfirmRestart(false)}
        >
          <Card className="w-full max-w-[320px] px-5 py-6 text-center">
            <h2 id="ws-restart-title" className="font-display text-[1.3rem] font-extrabold text-ink">
              إعادة المرحلة؟
            </h2>
            <p className="mt-2 text-[0.95rem] font-semibold text-ink-soft">
              ستفقد تقدمك الحالي في هذه المرحلة.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <Button
                type="button"
                variant="destructive"
                className="w-full"
                onClick={() => {
                  setConfirmRestart(false);
                  restart();
                }}
              >
                نعم، أعد البداية
              </Button>
              <Button
                type="button"
                variant="muted"
                className="w-full"
                onClick={() => setConfirmRestart(false)}
              >
                تراجع
              </Button>
            </div>
          </Card>
        </Overlay>
      )}

      <Card className="shrink-0 rounded-2xl min-[761px]:rounded-[var(--radius-panel)] [@media(max-height:500px)]:col-start-2 [@media(max-height:500px)]:row-start-1">
        <CardContent className="px-3 py-2 min-[761px]:px-4 min-[761px]:py-3.5">
          <div className="mb-1.5 flex items-center justify-between gap-2 min-[761px]:mb-2.5">
            <BackIconLink
              to={mode === 'normal' ? '/watersort/levels' : '/watersort'}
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
                aria-label={sfx ? 'كتم الصوت' : 'تشغيل الصوت'}
              >
                {sfx ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-1 min-[761px]:gap-2">
            <Chip label="الحركات" valueClass="text-teal-700">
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
        </CardContent>
      </Card>

      <div className="flex min-h-0 flex-1 items-center justify-center px-1 [@media(max-height:500px)]:col-start-1 [@media(max-height:500px)]:row-span-2 [@media(max-height:500px)]:row-start-1">
        <BottleBoard
          puzzle={puzzle}
          selected={selected}
          pendingPour={pendingPour}
          hint={hint}
          shake={shake}
          completedFlash={completedFlash}
          disabled={disabled}
          onTap={tapBottle}
          onPourDone={onPourDone}
          onShakeDone={clearShake}
        />
      </div>

      {hint && (
        <p className="shrink-0 px-2 text-center text-[0.82rem] font-bold text-amber-800">
          {hint.reason}
        </p>
      )}

      <Card className="shrink-0 rounded-2xl min-[761px]:rounded-[var(--radius-panel)] [@media(max-height:500px)]:col-start-2 [@media(max-height:500px)]:row-start-2">
        <CardContent className="flex flex-wrap items-center justify-center gap-2 px-3 py-2 min-[761px]:py-2.5 [@media(max-height:500px)]:flex-col">
          <Button
            type="button"
            onClick={requestHint}
            disabled={disabled || !!pendingPour || hintsLeft <= 0}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-sky-300/50 bg-sky-50 px-3.5 py-2.5 text-[0.95rem] text-sky-800 shadow-[0_3px_0_rgb(56_140_180/0.15)] hover:brightness-105 active:translate-y-[3px] disabled:opacity-45"
          >
            <Lightbulb size={16} strokeWidth={2.5} aria-hidden />
            تلميح ({toArabicDigits(hintsLeft)})
          </Button>
          {showUndo && (
            <Button
              type="button"
              variant="soft"
              size="icon"
              onClick={undo}
              disabled={disabled || !!pendingPour}
              aria-label="تراجع"
            >
              <Undo2 size={18} strokeWidth={2.5} />
            </Button>
          )}
          {showExtra && (
            <Button
              type="button"
              variant="soft"
              onClick={addExtraBottle}
              disabled={disabled || !!pendingPour || extraLeft <= 0}
              className="min-h-11 gap-1.5 px-3"
              aria-label="زجاجة إضافية"
            >
              <FlaskConical size={16} strokeWidth={2.5} aria-hidden />
              +زجاجة ({toArabicDigits(extraLeft)})
            </Button>
          )}
          <Button
            type="button"
            variant="destructive"
            size="icon"
            onClick={askRestart}
            disabled={!!pendingPour}
            className="bg-linear-to-b from-[#ff8f8f] to-coral shadow-[0_3px_0_var(--color-coral-deep)]"
            aria-label="إعادة"
          >
            <RotateCcw size={18} strokeWidth={2.5} />
          </Button>
        </CardContent>
      </Card>
    </section>
  );
}
