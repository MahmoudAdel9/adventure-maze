import { Package, PartyPopper, Star, Trophy } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router';
import { HomeLink } from '@/components/BackLink';
import { Overlay } from '@/components/Overlay';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toArabicDigits } from '@/utils/digits';
import { achievementById } from '../achievements';
import { BOX_LEVELS } from '../levels';
import { useBoxPusherStore } from '../store';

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

export function BoxPusherWinOverlay() {
  const navigate = useNavigate();
  const win = useBoxPusherStore((s) => s.winInfo)!;
  const level = useBoxPusherStore((s) => s.level)!;
  const mode = useBoxPusherStore((s) => s.mode);
  const restart = useBoxPusherStore((s) => s.restart);
  const hideWin = useBoxPusherStore((s) => s.hideWin);
  const startLevel = useBoxPusherStore((s) => s.startLevel);
  const isUnlocked = useBoxPusherStore((s) => s.isUnlocked);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const nextIndex = level.index + 1;
  const hasNext =
    mode === 'normal' && nextIndex < BOX_LEVELS.length && isUnlocked(nextIndex);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const resize = () => {
      c.width = window.innerWidth;
      c.height = window.innerHeight;
    };
    resize();
    const colors = ['#a78bfa', '#c4b5fd', '#fbbf24', '#f472b6', '#86efac', '#fdba74'];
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
        ctx.beginPath();
        ctx.ellipse(0, 0, p.w / 2, p.h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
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
    <Overlay labelledBy="bp-win-title" tone="boxpusher">
      <canvas
        className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
        ref={canvasRef}
      />
      <Card className="overlay-card relative z-[2] w-full max-w-[360px] animate-[popIn_0.45s_var(--ease-spring)] rounded-[28px] border-2 border-white/85 bg-linear-to-b from-[#f5f3ff] to-[#ede9fe] px-[22px] pb-[22px] pt-7 text-center shadow-[0_18px_44px_rgb(0_0_0/0.22)] backdrop-blur-none">
        <div className="mb-2 flex justify-center">
          <Package
            size={40}
            className="animate-[bounceSoft_1.5s_ease-in-out_infinite] text-violet-600"
          />
        </div>
        <h2
          id="bp-win-title"
          className="mb-1 inline-flex items-center justify-center gap-2 font-display text-[1.75rem] font-extrabold text-ink"
        >
          <PartyPopper size={28} className="text-amber-500" />
          برافو!
        </h2>
        <p className="mb-3 text-[1rem] font-bold text-violet-800">{win.label}</p>

        <div className="mb-3 flex justify-center gap-1">
          {Array.from({ length: 3 }, (_, i) => (
            <Star
              key={i}
              size={28}
              className={i < win.stars ? 'fill-amber-400 text-amber-400' : 'text-ink-mute/35'}
            />
          ))}
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2 text-[0.88rem] font-bold text-ink-soft">
          <div className="rounded-xl bg-white/70 px-2 py-2">
            الحركات
            <div className="font-display text-[1.15rem] text-ink">
              {toArabicDigits(win.moves)}
            </div>
          </div>
          <div className="rounded-xl bg-white/70 px-2 py-2">
            الهدف
            <div className="font-display text-[1.15rem] text-ink">
              {toArabicDigits(win.optimalMoves)}
            </div>
          </div>
          <div className="rounded-xl bg-white/70 px-2 py-2">
            الزقّات
            <div className="font-display text-[1.15rem] text-ink">
              {toArabicDigits(win.pushes)}
            </div>
          </div>
          <div className="rounded-xl bg-white/70 px-2 py-2">
            تلميحات
            <div className="font-display text-[1.15rem] text-ink">
              {toArabicDigits(win.hintsUsed)}
            </div>
          </div>
        </div>

        {win.newAchievements.length > 0 && (
          <div className="mb-3 rounded-xl border border-amber-300/50 bg-amber-50/80 px-3 py-2 text-[0.85rem] font-bold text-amber-900">
            <Trophy size={16} className="me-1 inline" />
            {win.newAchievements
              .map((id) => achievementById(id)?.title || id)
              .join(' · ')}
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          {hasNext && (
            <Button
              type="button"
              className="w-full"
              onClick={() => {
                hideWin();
                startLevel(nextIndex);
                navigate(`/boxpusher/play/${nextIndex}`);
              }}
            >
              المرحلة اللي بعدها
            </Button>
          )}
          <Button
            type="button"
            variant="soft"
            className="w-full"
            onClick={() => {
              hideWin();
              restart();
            }}
          >
            العب تاني
          </Button>
          <Button asChild variant="success" className="w-full">
            <Link
              to="/boxpusher/levels"
              onClick={() => {
                hideWin();
              }}
            >
              المراحل
            </Link>
          </Button>
          <HomeLink
            onClick={() => {
              hideWin();
            }}
          />
        </div>
      </Card>
    </Overlay>
  );
}
