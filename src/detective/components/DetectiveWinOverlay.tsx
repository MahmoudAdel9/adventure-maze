import { PartyPopper, Search, Star, Trophy } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { HomeLink } from '../../components/BackLink';
import { Overlay } from '../../components/Overlay';
import { toArabicDigits } from '../../utils/digits';
import { achievementById } from '../achievements';
import { DETECTIVE_CASES } from '../cases';
import { useDetectiveStore } from '../store';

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

export function DetectiveWinOverlay() {
  const navigate = useNavigate();
  const win = useDetectiveStore((s) => s.winInfo)!;
  const current = useDetectiveStore((s) => s.current)!;
  const mode = useDetectiveStore((s) => s.mode);
  const session = useDetectiveStore((s) => s.session);
  const restart = useDetectiveStore((s) => s.restart);
  const hideWin = useDetectiveStore((s) => s.hideWin);
  const startCase = useDetectiveStore((s) => s.startCase);
  const nextInSession = useDetectiveStore((s) => s.nextInSession);
  const isUnlocked = useDetectiveStore((s) => s.isUnlocked);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const nextIndex = current.index + 1;
  const hasNext =
    mode === 'normal' && nextIndex < DETECTIVE_CASES.length && isUnlocked(nextIndex);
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
    const colors = ['#fbbf24', '#818cf8', '#34d399', '#f472b6', '#fb923c', '#60a5fa'];
    const parts: Particle[] = [];
    for (let i = 0; i < 55; i++) {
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
    };
  }, [win]);

  return (
    <Overlay labelledBy="det-win-title" tone="detective">
      <canvas
        className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
        ref={canvasRef}
      />
      <div className="overlay-card relative z-[2] w-full max-w-[360px] animate-[popIn_0.45s_var(--ease-spring)] rounded-[28px] border-2 border-white/85 bg-linear-to-b from-[#fffbeb] to-[#fef3c7] px-[22px] pb-[22px] pt-7 text-center shadow-[0_18px_44px_rgb(0_0_0/0.22)]">
        <div className="mb-2 flex justify-center">
          <Search
            size={40}
            className="animate-[magnifySweep_1.5s_ease-in-out_infinite] text-amber-600"
          />
        </div>
        <h2
          id="det-win-title"
          className="mb-1 inline-flex items-center justify-center gap-2 font-display text-[1.75rem] font-extrabold text-ink"
        >
          حُلّت القضية!
          <PartyPopper size={28} strokeWidth={2} className="text-amber-500" aria-hidden />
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

        <p className="mb-1 font-display text-[1.2rem] font-bold text-amber-800">{win.label}</p>
        <p className="mb-3 text-[0.85rem] font-semibold text-ink-mute">
          أخطاء: {toArabicDigits(win.mistakes)}
          {win.hintsUsed > 0 ? ` · تلميحات: ${toArabicDigits(win.hintsUsed)}` : ''}
          {` · فحوصات: ${toArabicDigits(win.actions)}`}
        </p>

        <div className="mb-3 rounded-xl border border-leaf/30 bg-[#eefaf1] px-3 py-2.5 text-start">
          <p className="mb-0.5 text-[0.78rem] font-bold text-leaf">لماذا؟</p>
          <p className="text-[0.88rem] font-semibold leading-relaxed text-ink-soft">
            {win.explanation}
          </p>
        </div>

        {win.newAchievements.length > 0 && (
          <div className="mb-3 rounded-xl border border-amber-300/60 bg-amber-50/90 px-3 py-2 text-start">
            <p className="mb-1 inline-flex items-center gap-1.5 text-[0.85rem] font-bold text-amber-800">
              <Trophy size={14} /> شارات جديدة
            </p>
            <ul className="space-y-0.5 text-[0.82rem] font-semibold text-amber-900/90">
              {win.newAchievements.map((id) => (
                <li key={id}>
                  {achievementById(id)?.emoji} {achievementById(id)?.title ?? id}
                </li>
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
              className="rounded-2xl bg-linear-to-b from-amber-400 to-amber-600 px-[18px] py-[15px] font-display text-[1.12rem] font-bold text-white shadow-[0_4px_0_rgb(180_120_20)] transition hover:brightness-105 active:translate-y-[3px]"
            >
              القضية التالية
            </button>
          )}
          {mode === 'timed' && (
            <button
              type="button"
              onClick={() => {
                hideWin();
                nextInSession();
              }}
              className="rounded-2xl bg-linear-to-b from-amber-400 to-amber-600 px-[18px] py-[15px] font-display text-[1.12rem] font-bold text-white shadow-[0_4px_0_rgb(180_120_20)] transition hover:brightness-105 active:translate-y-[3px]"
            >
              تابع ({toArabicDigits(session?.score ?? 0)})
            </button>
          )}
          {hasNext && (
            <button
              type="button"
              onClick={() => {
                hideWin();
                startCase(nextIndex);
                navigate(`/detective/play/${nextIndex}`);
              }}
              className="rounded-2xl bg-linear-to-b from-amber-400 to-amber-600 px-[18px] py-[15px] font-display text-[1.12rem] font-bold text-white shadow-[0_4px_0_rgb(180_120_20)] transition hover:brightness-105 active:translate-y-[3px]"
            >
              القضية التالية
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
              إعادة التحقيق
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              hideWin();
              if (inChallenge) navigate('/detective');
              else navigate(mode === 'daily' ? '/detective' : '/detective/levels');
            }}
            className="rounded-2xl bg-linear-to-b from-indigo-400 to-indigo-600 px-[18px] py-[15px] font-display text-[1.12rem] font-bold text-white shadow-[0_4px_0_rgb(55_48_163)] transition active:translate-y-[3px]"
          >
            {mode === 'daily' || inChallenge ? 'القائمة' : 'القضايا'}
          </button>
          <HomeLink onClick={() => hideWin()} />
        </div>
      </div>
    </Overlay>
  );
}
