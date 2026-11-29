import { PartyPopper, Sparkles, Star } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { LEVELS } from '../constants';
import { prewarmLevel } from '../maze/buildLevel';
import { useGameStore } from '../store/gameStore';
import { progressFraction, toArabicDigits } from '../utils/digits';
import { HomeLink } from './BackLink';
import { Overlay } from './Overlay';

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

export function WinOverlay() {
  const navigate = useNavigate();
  const win = useGameStore((s) => s.winInfo)!;
  const levelIndex = useGameStore((s) => s.level!.levelIndex);
  const restart = useGameStore((s) => s.restart);
  const hideWin = useGameStore((s) => s.hideWin);
  const startLevel = useGameStore((s) => s.startLevel);
  const isLevelUnlocked = useGameStore((s) => s.isLevelUnlocked);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const nextIndex = levelIndex + 1;
  const hasNext = nextIndex < LEVELS.length && isLevelUnlocked(nextIndex);

  useEffect(() => {
    if (hasNext) prewarmLevel(nextIndex);
  }, [hasNext, nextIndex]);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const resize = () => {
      c.width = window.innerWidth;
      c.height = window.innerHeight;
    };
    resize();

    const colors = ['#ff6b6b', '#ffd93d', '#5ec985', '#6eb8e8', '#ff7a2f', '#ff9a4a'];
    const parts: Particle[] = [];
    for (let i = 0; i < 80; i++) {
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

  const collectedCount = [
    win.collectedStars & 1,
    win.collectedStars & 2,
    win.collectedStars & 4,
  ].filter(Boolean).length;

  return (
    <Overlay labelledBy="win-title" tone="maze">
      <canvas
        className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
        ref={canvasRef}
      />
      <div className="overlay-card relative z-[2] w-full max-w-[360px] animate-[popIn_0.45s_var(--ease-spring)] rounded-[28px] border-2 border-white/85 bg-linear-to-b from-[#fffef9] to-[#fff5dc] px-[22px] pb-[22px] pt-7 text-center shadow-[0_18px_44px_rgb(0_0_0/0.22)]">
        <h2
          id="win-title"
          className="mb-1 inline-flex items-center justify-center gap-2 font-display text-[1.75rem] font-extrabold text-ink"
        >
          أحسنت!
          <PartyPopper size={28} strokeWidth={2} className="text-accent" aria-hidden />
        </h2>
        <div
          className="my-2.5 flex justify-center gap-1.5"
          aria-label={`${win.stars} من 3 نجوم`}
        >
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
        <p className="mb-1 font-display text-[1.2rem] font-bold text-leaf">{win.label}</p>
        <p className="mb-1 text-[0.9rem] font-semibold text-ink-mute">
          خطواتك: {toArabicDigits(win.steps)} · الهدف: {toArabicDigits(win.optimal)}
        </p>
        <p className="mb-1 text-[0.85rem] font-semibold text-ink-mute">
          نجوم مجمّعة: <span dir="ltr">{progressFraction(collectedCount, 3)}</span>
          {win.hintsUsed > 0 ? ` · تلميحات: ${toArabicDigits(win.hintsUsed)}` : ''}
        </p>
        {win.golden && (
          <p className="mb-3 inline-flex items-center justify-center gap-1.5 text-[0.95rem] font-bold text-amber-700">
            <Sparkles size={16} />
            وجدت الجزرة الذهبية!
          </p>
        )}
        {!win.golden && <div className="mb-3" />}
        <div className="flex flex-col gap-2.5">
          {hasNext && (
            <button
              type="button"
              onClick={() => {
                hideWin();
                navigate(`/maze/play/${nextIndex}`);
                // Defer heavy build so the overlay closes immediately on tap
                setTimeout(() => startLevel(nextIndex), 0);
              }}
              className="rounded-2xl bg-linear-to-b from-accent-hot to-accent px-[18px] py-[15px] font-display text-[1.12rem] font-bold text-white shadow-[0_4px_0_var(--color-accent-deep)] transition hover:brightness-105 active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-accent-deep)]"
            >
              المرحلة التالية
            </button>
          )}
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
          <button
            type="button"
            onClick={() => {
              hideWin();
              navigate('/maze/levels');
            }}
            className="rounded-2xl bg-linear-to-b from-leaf-soft to-leaf px-[18px] py-[15px] font-display text-[1.12rem] font-bold text-white shadow-[0_4px_0_var(--color-leaf-deep)] transition active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-leaf-deep)]"
          >
            المراحل
          </button>
          <HomeLink onClick={() => hideWin()} />
        </div>
      </div>
    </Overlay>
  );
}
