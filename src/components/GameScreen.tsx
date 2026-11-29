import {
  CircleHelp,
  Grid3x3,
  Lightbulb,
  Pause,
  RotateCcw,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { LEVELS } from '../constants';
import { prewarmLevel } from '../maze/buildLevel';
import { useGameStore } from '../store/gameStore';
import { useSettingsStore } from '../store/settingsStore';
import type { Dir } from '../types';
import { progressFraction, toArabicDigits } from '../utils/digits';
import { BackIconLink, HomeIconLink } from './BackLink';
import { DPad } from './DPad';
import { MazeBoard } from './MazeBoard';
import { StarsRow } from './StarsRow';
import { WinOverlay } from './WinOverlay';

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

export function GameScreen() {
  const { levelId } = useParams();
  const navigate = useNavigate();

  const level = useGameStore((s) => s.level);
  const snap = useGameStore((s) => s.snap);
  const anim = useGameStore((s) => s.anim);
  const facing = useGameStore((s) => s.facing);
  const animateMove = useGameStore((s) => s.animateMove);
  const hintPath = useGameStore((s) => s.hintPath);
  const best = useGameStore((s) => s.best);
  const ratingStars = useGameStore((s) => s.ratingStars);
  const won = useGameStore((s) => s.won);
  const winInfo = useGameStore((s) => s.winInfo);
  const sfx = useSettingsStore((s) => s.sfx);
  const tryMove = useGameStore((s) => s.tryMove);
  const wait = useGameStore((s) => s.wait);
  const undo = useGameStore((s) => s.undo);
  const restart = useGameStore((s) => s.restart);
  const hideWin = useGameStore((s) => s.hideWin);
  const showHint = useGameStore((s) => s.showHint);
  const toggleSfx = useSettingsStore((s) => s.toggleSfx);
  const startLevel = useGameStore((s) => s.startLevel);
  const isLevelUnlocked = useGameStore((s) => s.isLevelUnlocked);

  useEffect(() => {
    const idx = Number(levelId);
    if (!Number.isFinite(idx) || idx < 0 || idx >= LEVELS.length || !isLevelUnlocked(idx)) {
      navigate('/maze/levels', { replace: true });
      return;
    }
    if (!level || level.levelIndex !== idx) {
      startLevel(idx);
    }
  }, [levelId, level, startLevel, isLevelUnlocked, navigate]);

  // Pre-build the next level while the player plays so "next" taps stay snappy
  useEffect(() => {
    if (!level) return;
    const next = level.levelIndex + 1;
    if (next < LEVELS.length && isLevelUnlocked(next)) {
      prewarmLevel(next);
    }
  }, [level, isLevelUnlocked]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (won && e.key !== 'Escape') return;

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
        tryMove(map[e.key]!);
        return;
      }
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
        showHint();
      }
      if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        wait();
      }
      if (e.key === 'Escape') hideWin();
    };

    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [won, tryMove, undo, restart, hideWin, showHint, wait]);

  if (!level || !snap) {
    return (
      <section className="flex animate-[fadeIn_0.45s_ease-out] flex-col gap-3 p-6 text-center">
        <p className="font-semibold text-ink-soft">جاري تحميل المرحلة…</p>
      </section>
    );
  }

  const bestScore = best[String(level.levelIndex)];
  const starRating = ratingStars[String(level.levelIndex)] || 0;
  const collectedCount = [
    snap.collectedStars & 1,
    snap.collectedStars & 2,
    snap.collectedStars & 4,
  ].filter(Boolean).length;
  const totalStars = level.entities.filter((e) => e.kind === 'star').length;
  const hasObstacles = level.entities.some((e) => e.kind === 'obstacle');

  const iconBtn =
    'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition active:translate-y-[2px] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent/45';
  const actionBtn =
    'rounded-xl px-3.5 py-2.5 font-display text-[0.95rem] font-bold transition active:translate-y-[3px] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent/45';
  const headerIcon =
    'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sand-edge/45 bg-white/70 text-ink-soft';

  return (
    <section
      data-fit-screen
      className="flex h-full max-h-full w-full animate-[fadeIn_0.45s_ease-out] flex-col gap-1.5 overflow-hidden min-[761px]:h-auto min-[761px]:max-h-none min-[761px]:gap-3 min-[761px]:overflow-visible [@media(max-height:500px)]:grid [@media(max-height:500px)]:grid-cols-[minmax(0,1fr)_auto] [@media(max-height:500px)]:grid-rows-[auto_minmax(0,1fr)] [@media(max-height:500px)]:gap-1.5"
    >
      {winInfo && level && <WinOverlay />}
      <div className="shrink-0 rounded-2xl border border-white/70 bg-panel/90 px-3 py-2 shadow-[var(--shadow-panel)] backdrop-blur-md min-[761px]:rounded-[var(--radius-panel)] min-[761px]:px-4 min-[761px]:py-3.5 [@media(max-height:500px)]:col-start-2 [@media(max-height:500px)]:row-start-1">
        <div className="mb-1.5 flex items-center justify-between gap-2 min-[761px]:mb-2.5">
          <BackIconLink to="/maze/levels" />
          <div className="text-center font-display text-[1.05rem] font-extrabold text-ink min-[761px]:text-[1.2rem]">
            {level.bonus ? 'مكافأة' : 'المرحلة'}{' '}
            {toArabicDigits(
              level.bonus
                ? level.levelIndex - LEVELS.filter((l) => !l.bonus).length + 1
                : level.levelIndex + 1,
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <HomeIconLink />
            <button
              type="button"
              onClick={toggleSfx}
              className={headerIcon}
              aria-label={sfx ? 'كتم الصوت' : 'تشغيل الصوت'}
            >
              {sfx ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <Link to="/maze/how-to-play" className={headerIcon} aria-label="كيف تلعب">
              <CircleHelp size={18} />
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-1 min-[761px]:gap-2">
          <Chip label="الخطوات" valueClass="text-accent">
            {toArabicDigits(snap.moves)}
          </Chip>
          <Chip label="الهدف" valueClass="text-leaf">
            {toArabicDigits(level.optimal)}
          </Chip>
          <Chip label="الأفضل">
            {bestScore != null ? toArabicDigits(bestScore) : '—'}
          </Chip>
          <Chip label="النجوم">
            {totalStars > 0 ? (
              <span className="text-[0.85rem] min-[761px]:text-[0.95rem]">
                <span dir="ltr">{progressFraction(collectedCount, totalStars)}</span>
              </span>
            ) : (
              <StarsRow count={starRating} size={15} />
            )}
          </Chip>
        </div>
      </div>

      <div className="flex min-h-0 w-full flex-1 items-center justify-center min-[761px]:h-[min(92vw,400px)] min-[761px]:max-h-[400px] min-[761px]:flex-none [@media(max-height:500px)]:col-start-1 [@media(max-height:500px)]:row-span-2 [@media(max-height:500px)]:row-start-1">
        <MazeBoard
          level={level}
          snap={snap}
          anim={anim}
          facing={facing}
          animateMove={animateMove}
          hintPath={hintPath}
          onMove={tryMove}
        />
      </div>

      {/* Mobile: compact bottom bar — D-pad + icon actions (single row) */}
      <div className="flex shrink-0 items-center justify-center gap-2.5 rounded-2xl border border-white/70 bg-panel/90 px-2.5 py-2 shadow-[var(--shadow-panel)] backdrop-blur-md min-[761px]:hidden [@media(max-height:500px)]:col-start-2 [@media(max-height:500px)]:row-start-2 [@media(max-height:500px)]:flex-col [@media(max-height:500px)]:justify-start">
        <DPad compact />
        <div className="grid grid-cols-3 gap-1.5 [@media(max-height:500px)]:grid-cols-2">
          <button
            type="button"
            onClick={showHint}
            className={`${iconBtn} border border-sky-300/50 bg-sky-50 text-sky-800 shadow-[0_3px_0_rgb(56_140_180/0.15)]`}
            aria-label="تلميح"
          >
            <Lightbulb size={18} strokeWidth={2.5} />
          </button>
          {hasObstacles && (
            <button
              type="button"
              onClick={wait}
              className={`${iconBtn} border border-[rgb(120_150_120/0.25)] bg-white/72 text-ink shadow-[0_3px_0_rgb(80_110_80/0.12)]`}
              aria-label="انتظار"
            >
              <Pause size={18} strokeWidth={2.5} />
            </button>
          )}
          <button
            type="button"
            onClick={undo}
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
            to="/maze/levels"
            className={`${iconBtn} bg-linear-to-b from-leaf-soft to-leaf text-white shadow-[0_3px_0_var(--color-leaf-deep)]`}
            aria-label="المراحل"
          >
            <Grid3x3 size={18} strokeWidth={2.5} />
          </Link>
        </div>
      </div>

      {/* Desktop: original labeled controls */}
      <div className="hidden flex-wrap items-center justify-center gap-4 rounded-[var(--radius-panel)] border border-white/70 bg-panel/90 px-4 py-3.5 shadow-[var(--shadow-panel)] backdrop-blur-md min-[761px]:flex">
        <DPad />
        <div className="flex min-w-[112px] flex-col gap-2">
          <button
            type="button"
            onClick={showHint}
            className={`${actionBtn} inline-flex items-center justify-center gap-1.5 border border-sky-300/50 bg-sky-50 text-sky-800 shadow-[0_3px_0_rgb(56_140_180/0.15)]`}
          >
            <Lightbulb size={16} strokeWidth={2.5} aria-hidden />
            تلميح
          </button>
          {hasObstacles && (
            <button
              type="button"
              onClick={wait}
              className={`${actionBtn} inline-flex items-center justify-center gap-1.5 border border-[rgb(120_150_120/0.25)] bg-white/72 text-ink shadow-[0_3px_0_rgb(80_110_80/0.12)]`}
            >
              <Pause size={16} strokeWidth={2.5} aria-hidden />
              انتظار
            </button>
          )}
          <button
            type="button"
            onClick={undo}
            className={`${actionBtn} inline-flex items-center justify-center gap-1.5 border border-[rgb(120_150_120/0.25)] bg-white/72 text-ink shadow-[0_3px_0_rgb(80_110_80/0.12)]`}
          >
            <Undo2 size={16} strokeWidth={2.5} aria-hidden />
            تراجع
          </button>
          <button
            type="button"
            onClick={restart}
            className={`${actionBtn} inline-flex items-center justify-center gap-1.5 bg-linear-to-b from-[#ff8f8f] to-coral text-white shadow-[0_4px_0_var(--color-coral-deep)] active:shadow-[0_1px_0_var(--color-coral-deep)]`}
          >
            <RotateCcw size={16} strokeWidth={2.5} aria-hidden />
            إعادة
          </button>
          <Link
            to="/maze/levels"
            className={`${actionBtn} inline-flex items-center justify-center gap-1.5 bg-linear-to-b from-leaf-soft to-leaf text-white shadow-[0_4px_0_var(--color-leaf-deep)] active:shadow-[0_1px_0_var(--color-leaf-deep)]`}
          >
            <Grid3x3 size={16} strokeWidth={2.5} aria-hidden />
            المراحل
          </Link>
        </div>
      </div>

      <p className="hidden text-center text-[0.72rem] font-semibold text-ink-mute opacity-90 min-[761px]:block">
        الأسهم أو WASD · انقر خلية مجاورة · Z تراجع · R إعادة · H تلميح
        {hasObstacles ? ' · مسافة انتظار' : ''}
      </p>
    </section>
  );
}
