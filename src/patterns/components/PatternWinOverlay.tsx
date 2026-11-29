import { PartyPopper, Star, Trophy } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { HomeLink } from '../../components/BackLink';
import { Overlay } from '../../components/Overlay';
import { toArabicDigits } from '../../utils/digits';
import { achievementById } from '../achievements';
import { completedSequence, missingIndex } from '../engine';
import { PATTERN_LEVELS } from '../levels';
import { usePatternStore } from '../store';
import { CompletedSequence } from './SequenceRow';

interface Particle {
  x: number;
  y: number;
  w: number;
  h: number;
  vy: number;
  vx: number;
  rot: number;
  vr: number;
  color: string;
}

export function PatternWinOverlay() {
  const navigate = useNavigate();
  const win = usePatternStore((s) => s.winInfo)!;
  const puzzle = usePatternStore((s) => s.puzzle)!;
  const mode = usePatternStore((s) => s.mode);
  const session = usePatternStore((s) => s.session);
  const restart = usePatternStore((s) => s.restart);
  const hideWin = usePatternStore((s) => s.hideWin);
  const startLevel = usePatternStore((s) => s.startLevel);
  const nextInSession = usePatternStore((s) => s.nextInSession);
  const isUnlocked = usePatternStore((s) => s.isUnlocked);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const nextIndex = puzzle.index + 1;
  const hasNext =
    mode === 'normal' && nextIndex < PATTERN_LEVELS.length && isUnlocked(nextIndex);
  const inChallenge = !!session && mode !== 'normal' && mode !== 'daily';
  const challengeDone =
    inChallenge && mode !== 'timed' && session.index + 1 >= session.queue.length;

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const resize = () => {
      c.width = window.innerWidth;
      c.height = window.innerHeight;
    };
    resize();
    const colors = ['#38bdf8', '#a78bfa', '#f472b6', '#34d399', '#fbbf24', '#fb923c'];
    const parts: Particle[] = [];
    for (let i = 0; i < 60; i++) {
      parts.push({
        x: Math.random() * c.width,
        y: Math.random() * -c.height * 0.4,
        w: 6 + Math.random() * 8,
        h: 8 + Math.random() * 10,
        vy: 2 + Math.random() * 4,
        vx: -2 + Math.random() * 4,
        rot: Math.random() * Math.PI,
        vr: -0.1 + Math.random() * 0.2,
        color: colors[i % colors.length]!,
      });
    }
    let raf = 0;
    const tick = () => {
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, c.width, c.height);
      let alive = false;
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y < c.height + 20) alive = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (alive) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      const ctx = c.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, c.width, c.height);
    };
  }, [win]);

  const completed = completedSequence(puzzle);
  const miss = missingIndex(puzzle);

  return (
    <Overlay labelledBy="pm-win-title" tone="patterns">
      <canvas
        className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
        ref={canvasRef}
      />
      <div className="overlay-card relative z-[2] w-full max-w-[360px] animate-[popIn_0.45s_var(--ease-spring)] rounded-[28px] border-2 border-white/85 bg-linear-to-b from-[#f8fbff] to-[#e8f4ff] px-[22px] pb-[22px] pt-7 text-center shadow-[0_18px_44px_rgb(0_0_0/0.22)]">
        <h2
          id="pm-win-title"
          className="mb-1 inline-flex items-center justify-center gap-2 font-display text-[1.75rem] font-extrabold text-ink"
        >
          أحسنت!
          <PartyPopper size={28} strokeWidth={2} className="text-sky-500" aria-hidden />
        </h2>

        <div className="my-2.5 flex justify-center gap-1.5" aria-label={`${win.stars} من 3 نجوم`}>
          {Array.from({ length: 3 }, (_, i) => {
            const filled = i < win.stars;
            return (
              <span
                key={i}
                className="inline-block animate-[starPop_0.5s_var(--ease-spring)_both]"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <Star
                  size={34}
                  strokeWidth={2}
                  className={
                    filled ? 'fill-[#e6a817] text-[#e6a817]' : 'fill-transparent text-[#c5b48a]'
                  }
                  aria-hidden
                />
              </span>
            );
          })}
        </div>

        <p className="mb-1 font-display text-[1.2rem] font-bold text-sky-700">{win.label}</p>
        <p className="mb-3 text-[0.85rem] font-semibold text-ink-mute">
          أخطاء: {toArabicDigits(win.mistakes)}
          {win.hintsUsed > 0 ? ` · تلميحات: ${toArabicDigits(win.hintsUsed)}` : ''}
          {` · ${toArabicDigits(win.elapsedSec)} ث`}
        </p>

        <div className="mb-3 rounded-2xl border border-sky-200/70 bg-white/80 px-3 py-3">
          <CompletedSequence items={completed} missingIndex={miss} tileSize={44} />
        </div>

        <div className="mb-3 rounded-xl border border-leaf/30 bg-[#eefaf1] px-3 py-2.5 text-start">
          <p className="mb-0.5 text-[0.78rem] font-bold text-leaf">لماذا؟</p>
          <p className="text-[0.88rem] font-semibold leading-relaxed text-ink-soft">
            {win.explanation}
          </p>
        </div>

        {win.newAchievements.length > 0 && (
          <div className="mb-3 rounded-xl border border-amber-300/60 bg-amber-50/90 px-3 py-2 text-start">
            <p className="mb-1 inline-flex items-center gap-1.5 text-[0.85rem] font-bold text-amber-800">
              <Trophy size={14} /> إنجازات جديدة
            </p>
            <ul className="space-y-0.5 text-[0.82rem] font-semibold text-amber-900/90">
              {win.newAchievements.map((id) => (
                <li key={id}>{achievementById(id)?.title ?? id}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          {inChallenge && !challengeDone && mode !== 'timed' && (
            <button
              type="button"
              onClick={() => {
                hideWin();
                nextInSession();
              }}
              className="rounded-2xl bg-linear-to-b from-sky-400 to-sky-600 px-[18px] py-[15px] font-display text-[1.12rem] font-bold text-white shadow-[0_4px_0_rgb(3_105_161)] transition hover:brightness-105 active:translate-y-[3px]"
            >
              اللغز التالي
            </button>
          )}
          {mode === 'timed' && (
            <button
              type="button"
              onClick={() => {
                hideWin();
                nextInSession();
              }}
              className="rounded-2xl bg-linear-to-b from-sky-400 to-sky-600 px-[18px] py-[15px] font-display text-[1.12rem] font-bold text-white shadow-[0_4px_0_rgb(3_105_161)] transition hover:brightness-105 active:translate-y-[3px]"
            >
              تابع ({toArabicDigits(session?.score ?? 0)})
            </button>
          )}
          {hasNext && (
            <button
              type="button"
              onClick={() => {
                hideWin();
                startLevel(nextIndex);
                navigate(`/patterns/play/${nextIndex}`);
              }}
              className="rounded-2xl bg-linear-to-b from-sky-400 to-sky-600 px-[18px] py-[15px] font-display text-[1.12rem] font-bold text-white shadow-[0_4px_0_rgb(3_105_161)] transition hover:brightness-105 active:translate-y-[3px]"
            >
              المرحلة التالية
            </button>
          )}
          {!inChallenge && (
            <button
              type="button"
              onClick={() => {
                hideWin();
                restart();
              }}
              className="rounded-2xl border border-[rgb(120_150_120/0.25)] bg-white/72 px-[18px] py-[15px] font-display text-[1.12rem] font-bold text-ink shadow-[0_3px_0_rgb(80_110_80/0.12)] transition active:translate-y-[3px]"
            >
              إعادة اللعب
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              hideWin();
              if (inChallenge) navigate('/patterns');
              else navigate(mode === 'daily' ? '/patterns' : '/patterns/levels');
            }}
            className="rounded-2xl bg-linear-to-b from-leaf-soft to-leaf px-[18px] py-[15px] font-display text-[1.12rem] font-bold text-white shadow-[0_4px_0_var(--color-leaf-deep)] transition active:translate-y-[3px]"
          >
            {mode === 'daily' || inChallenge ? 'القائمة' : 'المراحل'}
          </button>
          <HomeLink onClick={() => hideWin()} />
        </div>
      </div>
    </Overlay>
  );
}
