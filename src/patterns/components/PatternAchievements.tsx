import {
  CalendarDays,
  Crown,
  Flag,
  Shapes,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router';
import { toArabicDigits } from '../../utils/digits';
import { ACHIEVEMENTS, type AchievementDef } from '../achievements';
import { usePatternStore } from '../store';

const ICONS: Record<AchievementDef['icon'], typeof Trophy> = {
  flag: Flag,
  star: Sparkles,
  sparkles: Sparkles,
  trophy: Trophy,
  target: Target,
  zap: Zap,
  calendar: CalendarDays,
  crown: Crown,
  shapes: Shapes,
};

export function PatternAchievements() {
  const unlocked = usePatternStore((s) => s.achievements);
  const done = Object.values(unlocked).filter(Boolean).length;

  return (
    <section className="flex animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <div className="rounded-[var(--radius-panel)] border border-white/70 bg-panel/90 p-5 shadow-[var(--shadow-panel)] backdrop-blur-md">
        <div className="mb-4 text-center">
          <h1 className="font-display text-[clamp(1.55rem,5.5vw,2.05rem)] font-extrabold text-ink">
            الإنجازات
          </h1>
          <p className="mt-2 text-[0.95rem] font-semibold text-ink-soft">
            {toArabicDigits(done)}/{toArabicDigits(ACHIEVEMENTS.length)} مفتوحة
          </p>
        </div>

        <ul className="flex flex-col gap-2.5">
          {ACHIEVEMENTS.map((a) => {
            const open = !!unlocked[a.id];
            const Icon = ICONS[a.icon];
            return (
              <li
                key={a.id}
                className={[
                  'flex items-start gap-3 rounded-2xl border px-3.5 py-3',
                  open
                    ? 'border-amber-300/60 bg-amber-50/80'
                    : 'border-[#c8cec4] bg-[#eef0ec]/70 opacity-70',
                ].join(' ')}
              >
                <div
                  className={[
                    'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                    open ? 'bg-amber-200/70 text-amber-900' : 'bg-white/70 text-ink-mute',
                  ].join(' ')}
                >
                  <Icon size={20} strokeWidth={2.25} />
                </div>
                <div className="min-w-0 text-start">
                  <div className="font-display text-[1.05rem] font-extrabold text-ink">
                    {a.title}
                    {open ? ' ✓' : ''}
                  </div>
                  <p className="mt-0.5 text-[0.85rem] font-semibold text-ink-soft">{a.desc}</p>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-5">
          <Link
            to="/patterns"
            className="block rounded-2xl border border-[rgb(120_150_120/0.25)] bg-white/72 px-[18px] py-[15px] text-center font-display text-[1.12rem] font-bold text-ink shadow-[0_3px_0_rgb(80_110_80/0.12)] transition active:translate-y-[3px]"
          >
            رجوع للقائمة
          </Link>
        </div>
      </div>
    </section>
  );
}
