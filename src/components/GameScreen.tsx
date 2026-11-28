import { Grid3x3, RotateCcw, Undo2 } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { useGameStore } from '../store/gameStore';
import type { Dir } from '../types';
import { toArabicDigits } from '../utils/digits';
import { DPad } from './DPad';
import { MazeBoard } from './MazeBoard';
import { StarsRow } from './StarsRow';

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
    <div className="flex flex-col gap-0.5 rounded-xl border border-sand-edge/45 bg-white/70 px-1.5 py-2 text-center max-[760px]:py-1.5">
      <span className="order-first text-[0.68rem] font-bold text-ink-mute">{label}</span>
      <strong
        className={`flex items-center justify-center font-display text-[1.15rem] font-extrabold leading-tight max-[760px]:text-base ${valueClass}`}
      >
        {children}
      </strong>
    </div>
  );
}

export function GameScreen() {
  const level = useGameStore((s) => s.level)!;
  const pos = useGameStore((s) => s.pos);
  const steps = useGameStore((s) => s.steps);
  const anim = useGameStore((s) => s.anim);
  const animateMove = useGameStore((s) => s.animateMove);
  const best = useGameStore((s) => s.best);
  const stars = useGameStore((s) => s.stars);
  const won = useGameStore((s) => s.won);
  const tryMove = useGameStore((s) => s.tryMove);
  const undo = useGameStore((s) => s.undo);
  const restart = useGameStore((s) => s.restart);
  const goLevels = useGameStore((s) => s.goLevels);
  const hideWin = useGameStore((s) => s.hideWin);

  const bestScore = best[String(level.levelIndex)];
  const starCount = stars[String(level.levelIndex)] || 0;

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
      if (e.key === 'Escape') hideWin();
    };

    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [won, tryMove, undo, restart, hideWin]);

  const actionBtn =
    'rounded-xl px-3.5 py-2.5 font-display text-[0.95rem] font-bold transition active:translate-y-[3px] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent/45';

  return (
    <section className="flex animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <div className="rounded-[var(--radius-panel)] border border-white/70 bg-panel/90 px-4 py-3.5 shadow-[var(--shadow-panel)] backdrop-blur-md max-[760px]:p-3.5">
        <div className="mb-2.5 text-center font-display text-[1.2rem] font-extrabold text-ink">
          المرحلة {toArabicDigits(level.levelIndex + 1)}
        </div>
        <div className="grid grid-cols-4 gap-2 max-[760px]:gap-1.5">
          <Chip label="الخطوات" valueClass="text-accent">
            {toArabicDigits(steps)}
          </Chip>
          <Chip label="الهدف" valueClass="text-leaf">
            {toArabicDigits(level.optimal)}
          </Chip>
          <Chip label="الأفضل">
            {bestScore != null ? toArabicDigits(bestScore) : '—'}
          </Chip>
          <Chip label="النجوم">
            <StarsRow count={starCount} size={15} />
          </Chip>
        </div>
      </div>

      <MazeBoard
        maze={level.maze}
        pos={pos}
        goal={level.goal}
        anim={anim}
        animateMove={animateMove}
        onMove={tryMove}
      />

      <div className="flex flex-wrap items-center justify-center gap-4 rounded-[var(--radius-panel)] border border-white/70 bg-panel/90 px-4 py-3.5 shadow-[var(--shadow-panel)] backdrop-blur-md max-[760px]:p-3.5">
        <DPad />
        <div className="flex min-w-[112px] flex-col gap-2">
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
          <button
            type="button"
            onClick={goLevels}
            className={`${actionBtn} inline-flex items-center justify-center gap-1.5 bg-linear-to-b from-leaf-soft to-leaf text-white shadow-[0_4px_0_var(--color-leaf-deep)] active:shadow-[0_1px_0_var(--color-leaf-deep)]`}
          >
            <Grid3x3 size={16} strokeWidth={2.5} aria-hidden />
            المراحل
          </button>
        </div>
      </div>
      <p className="text-center text-[0.72rem] font-semibold text-ink-mute opacity-90 max-[760px]:hidden">
        الأسهم أو WASD · Z تراجع · R إعادة
      </p>
    </section>
  );
}
