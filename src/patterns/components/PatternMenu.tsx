import {
  BookOpen,
  CalendarDays,
  Grid3x3,
  Shapes,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { HomeLink } from '@/components/BackLink';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useSettingsStore } from '@/store/settingsStore';
import { progressFraction, toArabicDigits } from '@/utils/digits';
import { getDailyDateKey } from '../daily';
import { PATTERN_LEVELS } from '../levels';
import { usePatternStore } from '../store';
import type { ChallengeMode } from '../types';

const skyPrimaryBtn =
  'w-full bg-linear-to-b from-sky-400 to-sky-600 text-white shadow-[0_4px_0_rgb(3_105_161)] hover:brightness-105 hover:-translate-y-px active:shadow-[0_1px_0_rgb(3_105_161)]';

export function PatternMenu() {
  const navigate = useNavigate();
  const unlocked = usePatternStore((s) => s.unlocked);
  const completed = usePatternStore((s) => s.completed);
  const daily = usePatternStore((s) => s.daily);
  const achievements = usePatternStore((s) => s.achievements);
  const startChallenge = usePatternStore((s) => s.startChallenge);
  const sfx = useSettingsStore((s) => s.sfx);
  const toggleSfx = useSettingsStore((s) => s.toggleSfx);

  const done = Object.keys(completed).length;
  const achCount = Object.values(achievements).filter(Boolean).length;
  const todayDone = !!daily[getDailyDateKey()];

  const playFromMenu = () => {
    let start = Math.min(unlocked - 1, PATTERN_LEVELS.length - 1);
    for (let i = 0; i < unlocked; i++) {
      if (!completed[String(i)]) {
        start = i;
        break;
      }
    }
    navigate(`/patterns/play/${start}`);
  };

  const openChallenge = (mode: Exclude<ChallengeMode, 'normal' | 'daily'>) => {
    startChallenge(mode);
    navigate(`/patterns/challenge/${mode}`);
  };

  return (
    <section className="flex w-full animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <Card className="text-center">
        <CardContent className="relative px-5 pb-8 pt-7">
          <Button
            type="button"
            size="icon"
            onClick={toggleSfx}
            className="absolute start-4 top-4"
            aria-label={sfx ? 'كتم الصوت' : 'تشغيل الصوت'}
          >
            {sfx ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </Button>

          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
            <div className="absolute inset-x-[-20%] bottom-[-40%] h-[55%] bg-[radial-gradient(ellipse_at_50%_0%,rgb(56_189_248/0.22),transparent_70%)]" />
          </div>

          <div className="relative mx-auto mb-3 flex h-[88px] items-center justify-center">
            <div className="absolute top-1/2 left-1/2 h-[110px] w-[110px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(167_139_250/0.35)_0%,transparent_68%)] animate-[pulseRing_3s_ease-in-out_infinite]" />
            <Shapes
              className="relative z-[2] animate-[bounceSoft_2.4s_ease-in-out_infinite] text-sky-600 drop-shadow-[0_6px_8px_rgb(40_70_40/0.18)]"
              size={64}
              strokeWidth={1.75}
            />
          </div>

          <h1 className="relative font-display text-[clamp(1.55rem,5.5vw,2.05rem)] font-extrabold leading-snug tracking-tight text-ink">
            سيّد الأنماط
          </h1>
          <p className="relative mt-2 text-[0.98rem] font-semibold leading-relaxed text-ink-soft">
            اكتشف القاعدة واختر ما يأتي بعد ذلك!
          </p>

          <div className="relative mx-auto mt-3.5 flex flex-wrap items-center justify-center gap-2">
            <Badge variant="stat">
              مكتمل
              <strong className="font-display text-[1.05rem] text-sky-700" dir="ltr">
                {progressFraction(done, PATTERN_LEVELS.length)}
              </strong>
            </Badge>
            <Badge variant="gold">
              إنجازات
              <strong className="font-display text-[1.05rem]">{toArabicDigits(achCount)}</strong>
            </Badge>
          </div>

          <div className="relative mt-5 flex flex-col gap-3">
            <Button type="button" onClick={playFromMenu} className={skyPrimaryBtn}>
              ابدأ اللعب
            </Button>
            <Button asChild variant="success" className="w-full py-4">
              <Link to="/patterns/levels">
                <Grid3x3 size={20} strokeWidth={2.25} aria-hidden />
                اختر المرحلة
              </Link>
            </Button>
            <Button
              asChild
              className="w-full border border-sky-300/45 bg-sky-50/90 py-[14px] text-[1.05rem] text-sky-900 shadow-[0_3px_0_rgb(56_140_180/0.15)] hover:brightness-105 active:translate-y-[3px]"
            >
              <Link to="/patterns/daily">
                <CalendarDays size={20} strokeWidth={2.25} aria-hidden />
                لغز اليوم
                {todayDone ? (
                  <span className="rounded-lg bg-leaf/15 px-2 py-0.5 text-[0.75rem] text-leaf">
                    ✓
                  </span>
                ) : null}
              </Link>
            </Button>

            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                onClick={() => openChallenge('timed')}
                className="inline-flex gap-1.5 rounded-2xl border border-violet-300/45 bg-violet-50/90 px-3 py-3 text-[0.92rem] text-violet-900 shadow-none hover:brightness-105"
              >
                <Sparkles size={16} /> سباق الوقت
              </Button>
              <Button
                type="button"
                onClick={() => openChallenge('perfect')}
                className="inline-flex gap-1.5 rounded-2xl border border-leaf/40 bg-[#eefaf1] px-3 py-3 text-[0.92rem] text-leaf-deep shadow-none hover:brightness-105"
              >
                <Sparkles size={16} /> جولة مثالية
              </Button>
              <Button
                type="button"
                onClick={() => openChallenge('nohint')}
                className="inline-flex gap-1.5 rounded-2xl border border-amber-300/45 bg-amber-50/90 px-3 py-3 text-[0.92rem] text-amber-900 shadow-none hover:brightness-105"
              >
                بدون تلميح
              </Button>
              <Button
                type="button"
                onClick={() => openChallenge('mixed')}
                className="inline-flex gap-1.5 rounded-2xl border border-pink-300/45 bg-pink-50/90 px-3 py-3 text-[0.92rem] text-pink-900 shadow-none hover:brightness-105"
              >
                مختلط
              </Button>
            </div>

            <Button
              asChild
              className="w-full border border-amber-300/45 bg-amber-50/80 py-[14px] text-[1.05rem] text-amber-900 shadow-[0_3px_0_rgb(180_120_40/0.15)] hover:brightness-105 active:translate-y-[3px]"
            >
              <Link to="/patterns/achievements">
                <Trophy size={20} strokeWidth={2.25} aria-hidden />
                الإنجازات
              </Link>
            </Button>
            <Button asChild variant="soft" className="w-full py-[14px] text-[1.05rem]">
              <Link to="/patterns/how-to-play">
                <BookOpen size={20} strokeWidth={2.25} aria-hidden />
                كيف تلعب
              </Link>
            </Button>
            <HomeLink />
          </div>
        </CardContent>
      </Card>
    </section>
  );
}