import {
  CalendarDays,
  Crown,
  Flag,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { BackLink, HomeLink } from '../../components/BackLink';
import { progressFraction } from '../../utils/digits';
import { ACHIEVEMENTS, type AchievementDef } from '../achievements';
import { useUnblockStore } from '../store';

const ICONS: Record<AchievementDef['icon'], typeof Trophy> = {
  flag: Flag,
  star: Sparkles,
  sparkles: Sparkles,
  trophy: Trophy,
  target: Target,
  zap: Zap,
  calendar: CalendarDays,
  crown: Crown,
};

export function AchievementsScreen() {
  const unlocked = useUnblockStore((s) => s.achievements);
  const done = Object.values(unlocked).filter(Boolean).length;

  return (
    <section className="flex animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <Card>
        <CardContent className="p-5">
          <div className="mb-4 text-center">
            <h1 className="font-display text-[clamp(1.55rem,5.5vw,2.05rem)] font-extrabold text-ink">
              الإنجازات
            </h1>
            <p className="mt-2 text-[0.95rem] font-semibold text-ink-soft">
              <span dir="ltr">{progressFraction(done, ACHIEVEMENTS.length)}</span> مفتوحة
            </p>
          </div>

          <ul className="flex flex-col gap-2.5">
            {ACHIEVEMENTS.map((a) => {
              const open = !!unlocked[a.id];
              const Icon = ICONS[a.icon];
              return (
                <li key={a.id}>
                  <Card
                    size="sm"
                    className={[
                      'flex-row items-start gap-3 border px-3.5 py-3 shadow-none backdrop-blur-none',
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
                  </Card>
                </li>
              );
            })}
          </ul>

          <div className="mt-5 flex flex-col gap-2.5">
            <BackLink to="/unblock" />
            <HomeLink />
          </div>
        </CardContent>
      </Card>
    </section>
  );
}