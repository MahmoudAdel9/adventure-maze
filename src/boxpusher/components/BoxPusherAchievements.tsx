import {
  Calendar,
  Crown,
  Flag,
  Package,
  Sparkles,
  Star,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import { BackLink, HomeLink } from '@/components/BackLink';
import { Card } from '@/components/ui/card';
import { toArabicDigits } from '@/utils/digits';
import { ACHIEVEMENTS, type AchievementDef } from '../achievements';
import { useBoxPusherStore } from '../store';

const ICONS: Record<AchievementDef['icon'], typeof Trophy> = {
  flag: Flag,
  star: Star,
  sparkles: Sparkles,
  trophy: Trophy,
  target: Target,
  zap: Zap,
  calendar: Calendar,
  crown: Crown,
  package: Package,
};

export function BoxPusherAchievements() {
  const unlocked = useBoxPusherStore((s) => s.achievements);
  const done = Object.values(unlocked).filter(Boolean).length;

  return (
    <section className="flex w-full animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <Card className="px-4 pb-6 pt-6">
        <h1 className="mb-1 text-center font-display text-[1.45rem] font-extrabold text-ink">
          الجوايز
        </h1>
        <p className="mb-4 text-center text-[0.9rem] font-semibold text-ink-soft">
          {toArabicDigits(done)}/{toArabicDigits(ACHIEVEMENTS.length)} مفتوحة
        </p>

        <div className="flex flex-col gap-2.5">
          {ACHIEVEMENTS.map((a) => {
            const Icon = ICONS[a.icon];
            const on = !!unlocked[a.id];
            return (
              <div
                key={a.id}
                className={[
                  'flex items-center gap-3 rounded-2xl border-2 px-3.5 py-3',
                  on
                    ? 'border-violet-300 bg-linear-to-b from-[#f5f3ff] to-[#ede9fe]'
                    : 'border-[#d5d9d2] bg-[#f3f4f1] opacity-70',
                ].join(' ')}
              >
                <span
                  className={[
                    'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                    on ? 'bg-violet-100 text-violet-700' : 'bg-white/70 text-ink-mute',
                  ].join(' ')}
                >
                  <Icon size={22} strokeWidth={2.25} />
                </span>
                <div className="min-w-0 flex-1 text-start">
                  <p className="font-display text-[1.05rem] font-extrabold text-ink">{a.title}</p>
                  <p className="text-[0.82rem] font-semibold text-ink-soft">{a.desc}</p>
                </div>
                {on ? (
                  <span className="text-[0.85rem] font-bold text-leaf">✓</span>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <BackLink to="/boxpusher" />
          <HomeLink />
        </div>
      </Card>
    </section>
  );
}
