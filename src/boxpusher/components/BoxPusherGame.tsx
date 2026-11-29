import { Lightbulb, RotateCcw, Undo2, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { AchievementToaster } from '@/components/AchievementToaster';
import { BackIconLink, HomeIconLink } from '@/components/BackLink';
import { DPad } from '@/components/DPad';
import { Overlay } from '@/components/Overlay';
import { StarsRow } from '@/components/StarsRow';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useSettingsStore } from '@/store/settingsStore';
import { toArabicDigits } from '@/utils/digits';
import { useBoxPusherStore } from '../store';
import { DIFFICULTY_LABELS, MODE_LABELS } from '../theme';
import type { ChallengeMode, Dir } from '../types';
import { BoxBoard } from './BoxBoard';
import { BoxPusherFailOverlay } from './BoxPusherFailOverlay';
import { BoxPusherWinOverlay } from './BoxPusherWinOverlay';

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

export function BoxPusherGame({ daily }: Props) {
  const { levelId, mode: modeParam } = useParams();
  const navigate = useNavigate();

  const level = useBoxPusherStore((s) => s.level);
  const snap = useBoxPusherStore((s) => s.snap);
  const pending = useBoxPusherStore((s) => s.pending);
  const animating = useBoxPusherStore((s) => s.animating);
  const hint = useBoxPusherStore((s) => s.hint);
  const hintsLeft = useBoxPusherStore((s) => s.hintsLeft);
  const mode = useBoxPusherStore((s) => s.mode);
  const status = useBoxPusherStore((s) => s.status);
  const winInfo = useBoxPusherStore((s) => s.winInfo);
  const failReason = useBoxPusherStore((s) => s.failReason);
  const remainingSec = useBoxPusherStore((s) => s.remainingSec);
  const shake = useBoxPusherStore((s) => s.shake);
  const placedFlash = useBoxPusherStore((s) => s.placedFlash);
  const bestMoves = useBoxPusherStore((s) => s.bestMoves);
  const starsMap = useBoxPusherStore((s) => s.stars);
  const toastAchievements = useBoxPusherStore((s) => s.toastAchievements);

  const startLevel = useBoxPusherStore((s) => s.startLevel);
  const startDaily = useBoxPusherStore((s) => s.startDaily);
  const tryMove = useBoxPusherStore((s) => s.tryMove);
  const finishAnim = useBoxPusherStore((s) => s.finishAnim);
  const undo = useBoxPusherStore((s) => s.undo);
  const restart = useBoxPusherStore((s) => s.restart);
  const requestHint = useBoxPusherStore((s) => s.requestHint);
  const tickTimer = useBoxPusherStore((s) => s.tickTimer);
  const clearToasts = useBoxPusherStore((s) => s.clearToasts);
  const clearShake = useBoxPusherStore((s) => s.clearShake);
  const isUnlocked = useBoxPusherStore((s) => s.isUnlocked);

  const sfx = useSettingsStore((s) => s.sfx);
  const toggleSfx = useSettingsStore((s) => s.toggleSfx);

  const [confirmRestart, setConfirmRestart] = useState(false);
  const [introDismissedFor, setIntroDismissedFor] = useState<string | null>(null);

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
      'timed',
      'sequence',
    ];
    const challenge = allowed.includes(m) ? m : 'normal';
    if (!Number.isFinite(idx) || idx < 0) {
      navigate('/boxpusher/levels', { replace: true });
      return;
    }
    if (challenge === 'normal' && !isUnlocked(idx)) {
      navigate('/boxpusher/levels', { replace: true });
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

  const moves = snap?.moves ?? 0;
  const introKey = level ? `${mode}:${level.id}` : null;
  const showIntro =
    !!level?.intro &&
    status === 'playing' &&
    moves === 0 &&
    introKey != null &&
    introDismissedFor !== introKey;

  const askRestart = useCallback(() => {
    if (moves >= 3) setConfirmRestart(true);
    else restart();
  }, [moves, restart]);

  const onMove = useCallback(
    (dir: Dir) => {
      if (status !== 'playing' || animating) return;
      tryMove(dir);
    },
    [status, animating, tryMove],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (status === 'won' || status === 'failed' || animating) return;
      const map: Record<string, Dir> = {
        ArrowUp: 'N',
        ArrowDown: 'S',
        ArrowLeft: 'W',
        ArrowRight: 'E',
        w: 'N',
        W: 'N',
        s: 'S',
        S: 'S',
        a: 'W',
        A: 'W',
        d: 'E',
        D: 'E',
      };
      if (map[e.key]) {
        e.preventDefault();
        onMove(map[e.key]!);
        return;
      }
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
  }, [status, animating, onMove, undo, askRestart, requestHint]);

  if (!level || !snap) {
    return (
      <section className="flex animate-[fadeIn_0.45s_ease-out] flex-col gap-3 p-6 text-center">
        <p className="font-semibold text-ink-soft">ثواني واللغز جاي…</p>
        <Link to="/boxpusher" className="font-bold text-violet-700">
          رجوع
        </Link>
      </section>
    );
  }

  const bestScore = level.index >= 0 ? bestMoves[String(level.index)] : undefined;
  const starRating = level.index >= 0 ? starsMap[String(level.index)] || 0 : 0;
  const title =
    mode === 'daily' ? 'لغز اليوم' : `المرحلة ${toArabicDigits(level.index + 1)}`;
  const disabled = status !== 'playing';
  const showUndo = mode !== 'noUndo';

  return (
    <section
      data-fit-screen
      className="flex h-full max-h-full w-full animate-[fadeIn_0.45s_ease-out] flex-col gap-1.5 overflow-hidden pb-[max(0.25rem,env(safe-area-inset-bottom,0px))] min-[761px]:h-auto min-[761px]:max-h-none min-[761px]:gap-3 min-[761px]:overflow-visible [@media(max-height:500px)]:grid [@media(max-height:500px)]:grid-cols-[minmax(0,1fr)_auto] [@media(max-height:500px)]:grid-rows-[auto_minmax(0,1fr)] [@media(max-height:500px)]:gap-1.5"
    >
      {winInfo && status === 'won' && <BoxPusherWinOverlay />}
      {failReason && status === 'failed' && <BoxPusherFailOverlay />}
      <AchievementToaster titles={toastAchievements} onClear={clearToasts} />

      {showIntro && level.intro && (
        <Overlay
          labelledBy="bp-intro-title"
          tone="boxpusher"
          onBackdropClick={() => setIntroDismissedFor(introKey)}
        >
          <Card className="w-full max-w-[320px] px-5 py-6 text-center">
            <h2 id="bp-intro-title" className="font-display text-[1.3rem] font-extrabold text-ink">
              نصيحة
            </h2>
            <p className="mt-2 text-[0.95rem] font-semibold text-ink-soft">{level.intro}</p>
            <Button
              type="button"
              className="mt-4 w-full"
              onClick={() => setIntroDismissedFor(introKey)}
            >
              يلا نلعب
            </Button>
          </Card>
        </Overlay>
      )}

      {confirmRestart && (
        <Overlay
          labelledBy="bp-restart-title"
          tone="boxpusher"
          onBackdropClick={() => setConfirmRestart(false)}
        >
          <Card className="w-full max-w-[320px] px-5 py-6 text-center">
            <h2 id="bp-restart-title" className="font-display text-[1.3rem] font-extrabold text-ink">
              تعيد المرحلة؟
            </h2>
            <p className="mt-2 text-[0.95rem] font-semibold text-ink-soft">
              هتبدأ المرحلة من الأول تاني.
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
                أيوه، من الأول
              </Button>
              <Button
                type="button"
                variant="muted"
                className="w-full"
                onClick={() => setConfirmRestart(false)}
              >
                لأ، كمّل
              </Button>
            </div>
          </Card>
        </Overlay>
      )}

      <Card className="shrink-0 rounded-2xl min-[761px]:rounded-[var(--radius-panel)] [@media(max-height:500px)]:col-start-2 [@media(max-height:500px)]:row-start-1">
        <CardContent className="px-3 py-2 min-[761px]:px-4 min-[761px]:py-3.5">
          <div className="mb-1.5 flex items-center justify-between gap-2 min-[761px]:mb-2.5">
            <BackIconLink to={mode === 'normal' ? '/boxpusher/levels' : '/boxpusher'} />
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
          <div className="grid grid-cols-5 gap-1 min-[761px]:gap-2">
            <Chip label="حركات" valueClass="text-violet-700">
              {toArabicDigits(moves)}
            </Chip>
            <Chip label="زقّات" valueClass="text-amber-700">
              {toArabicDigits(snap.pushes)}
            </Chip>
            <Chip
              label={mode === 'limited' ? 'الحد' : 'الهدف'}
              valueClass="text-leaf"
            >
              {toArabicDigits(
                mode === 'limited' ? level.pushLimit : level.minMoves,
              )}
            </Chip>
            <Chip label={mode === 'timed' ? 'الوقت' : 'الأحسن'}>
              {mode === 'timed'
                ? toArabicDigits(remainingSec ?? 0)
                : bestScore != null
                  ? toArabicDigits(bestScore)
                  : '—'}
            </Chip>
            <Chip label="نجوم">
              <StarsRow count={starRating} size={14} />
            </Chip>
          </div>
        </CardContent>
      </Card>

      <div className="flex min-h-0 flex-1 items-center justify-center px-1 [@media(max-height:500px)]:col-start-1 [@media(max-height:500px)]:row-span-2 [@media(max-height:500px)]:row-start-1">
        <BoxBoard
          grid={level.grid}
          snap={snap}
          pending={pending}
          hint={hint}
          shake={shake}
          placedFlash={placedFlash}
          disabled={disabled || animating}
          onMove={onMove}
          onAnimDone={finishAnim}
          onShakeDone={clearShake}
        />
      </div>

      {hint && (
        <p
          className={[
            'shrink-0 px-2 text-center text-[0.82rem] font-bold',
            hint.suggestUndo ? 'text-coral' : 'text-amber-800',
          ].join(' ')}
        >
          {hint.reason}
        </p>
      )}

      <Card className="shrink-0 rounded-2xl min-[761px]:rounded-[var(--radius-panel)] [@media(max-height:500px)]:col-start-2 [@media(max-height:500px)]:row-start-2">
        <CardContent className="flex flex-wrap items-center justify-center gap-2 px-3 py-2 min-[761px]:py-2.5 [@media(max-height:500px)]:flex-col">
          <Button
            type="button"
            onClick={requestHint}
            disabled={disabled || animating || hintsLeft <= 0}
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
              disabled={disabled || animating}
              aria-label="رجوع"
              className={hint?.suggestUndo ? 'ring-2 ring-coral' : ''}
            >
              <Undo2 size={18} strokeWidth={2.5} />
            </Button>
          )}
          <Button
            type="button"
            variant="destructive"
            size="icon"
            onClick={askRestart}
            disabled={animating}
            className="bg-linear-to-b from-[#ff8f8f] to-coral shadow-[0_3px_0_var(--color-coral-deep)]"
            aria-label="إعادة"
          >
            <RotateCcw size={18} strokeWidth={2.5} />
          </Button>
          <div className="ms-1">
            <DPad compact onMove={onMove} />
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
