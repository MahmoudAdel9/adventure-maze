import {
  Clock,
  FlaskConical,
  Sparkles,
  Target,
  Timer,
  Undo2,
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { BackLink, HomeLink } from '@/components/BackLink';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toArabicDigits } from '@/utils/digits';
import { WATER_SORT_LEVELS } from '../levels';
import { useWaterSortStore } from '../store';
import type { ChallengeMode } from '../types';

const CHALLENGES: Array<{
  mode: Exclude<ChallengeMode, 'normal' | 'daily'>;
  title: string;
  desc: string;
  icon: typeof Clock;
}> = [
  {
    mode: 'limited',
    title: 'حركات محدودة',
    desc: 'أكمل المرحلة قبل نفاد الحركات',
    icon: Timer,
  },
  {
    mode: 'perfect',
    title: 'فرز مثالي',
    desc: 'حلّ خلال هدف النجوم الثلاث',
    icon: Sparkles,
  },
  {
    mode: 'noUndo',
    title: 'بدون تراجع',
    desc: 'أكمل بدون استخدام التراجع',
    icon: Undo2,
  },
  {
    mode: 'noExtra',
    title: 'بدون زجاجة إضافية',
    desc: 'استخدم الزجاجات الأصلية فقط',
    icon: FlaskConical,
  },
  {
    mode: 'timed',
    title: 'سباق الوقت',
    desc: 'سابق الساعة قبل أن ينتهي الوقت',
    icon: Clock,
  },
];

export function WaterSortChallenges() {
  const navigate = useNavigate();
  const unlocked = useWaterSortStore((s) => s.unlocked);
  const isUnlocked = useWaterSortStore((s) => s.isUnlocked);
  const [picked, setPicked] = useState<ChallengeMode | null>(null);

  const unlockedLevels = WATER_SORT_LEVELS.filter((l) => isUnlocked(l.index));

  return (
    <section className="flex w-full animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <Card className="px-4 pb-6 pt-6">
        <h1 className="mb-1 text-center font-display text-[1.45rem] font-extrabold text-ink">
          التحديات
        </h1>
        <p className="mb-4 text-center text-[0.9rem] font-semibold text-ink-soft">
          اختر تحدياً ثم مرحلة مفتوحة
        </p>

        {!picked ? (
          <div className="flex flex-col gap-2.5">
            {CHALLENGES.map((c) => {
              const Icon = c.icon;
              return (
                <Button
                  key={c.mode}
                  type="button"
                  variant="soft"
                  onClick={() => setPicked(c.mode)}
                  className="h-auto w-full justify-start gap-3 px-3.5 py-3.5 text-start"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                    <Icon size={22} strokeWidth={2.25} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[1.05rem] font-extrabold text-ink">
                      {c.title}
                    </span>
                    <span className="block text-[0.82rem] font-semibold text-ink-soft">
                      {c.desc}
                    </span>
                  </span>
                </Button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            <p className="mb-1 text-center text-[0.9rem] font-bold text-ink-soft">
              اختر مرحلة ({toArabicDigits(Math.min(unlocked, WATER_SORT_LEVELS.length))} مفتوحة)
            </p>
            {unlockedLevels.length === 0 ? (
              <p className="text-center font-semibold text-ink-soft">لا توجد مراحل مفتوحة بعد</p>
            ) : (
              unlockedLevels.map((lvl) => (
                <Button
                  key={lvl.id}
                  type="button"
                  className="w-full"
                  onClick={() => navigate(`/watersort/challenge/${picked}/${lvl.index}`)}
                >
                  <Target size={18} aria-hidden />
                  المرحلة {toArabicDigits(lvl.index + 1)}
                </Button>
              ))
            )}
            <Button type="button" variant="muted" className="w-full" onClick={() => setPicked(null)}>
              رجوع للتحديات
            </Button>
          </div>
        )}

        <div className="mt-5 flex flex-col gap-2.5">
          <BackLink to="/watersort" />
          <HomeLink />
        </div>
      </Card>
    </section>
  );
}
