import {
  BookOpen,
  CalendarDays,
  Grid3x3,
  Search,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { HomeLink } from '@/components/BackLink';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useSettingsStore } from '@/store/settingsStore';
import { progressFraction, toArabicDigits } from '@/utils/digits';
import { DETECTIVE_CASES, getRiddleCases, isRiddleCase } from '../cases';
import { getDailyDateKey } from '../daily';
import { useDetectiveStore } from '../store';

const AMBER_CTA =
  'bg-linear-to-b from-amber-400 to-amber-600 shadow-[0_4px_0_rgb(180_120_20)] hover:brightness-105 active:shadow-[0_1px_0_rgb(180_120_20)]';
const INDIGO_CTA =
  'bg-linear-to-b from-indigo-400 to-indigo-600 shadow-[0_5px_0_rgb(55_48_163)] hover:brightness-105';
const AMBER_SOFT =
  'border border-amber-300/45 bg-amber-50/80 text-amber-900 shadow-[0_3px_0_rgb(180_120_40/0.15)]';

export function DetectiveMenu() {
  const navigate = useNavigate();
  const unlocked = useDetectiveStore((s) => s.unlocked);
  const completed = useDetectiveStore((s) => s.completed);
  const daily = useDetectiveStore((s) => s.daily);
  const achievements = useDetectiveStore((s) => s.achievements);
  const sfx = useSettingsStore((s) => s.sfx);
  const toggleSfx = useSettingsStore((s) => s.toggleSfx);

  const riddles = getRiddleCases();
  const done = riddles.filter((c) => completed[String(c.index)]).length;
  const achCount = Object.values(achievements).filter(Boolean).length;
  const todayDone = !!daily[getDailyDateKey()];

  const playFromMenu = () => {
    const unlockedRiddles = riddles.slice(0, unlocked);
    let start = unlockedRiddles[unlockedRiddles.length - 1]?.index ?? 0;
    for (const c of unlockedRiddles) {
      if (!completed[String(c.index)]) {
        start = c.index;
        break;
      }
    }
    if (!isRiddleCase(DETECTIVE_CASES[start]!)) start = riddles[0]?.index ?? 0;
    navigate(`/detective/play/${start}`);
  };

  return (
    <section className="flex w-full animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <Card className="px-5 pb-8 pt-7 text-center">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={toggleSfx}
          className="absolute start-4 top-4"
          aria-label={sfx ? 'كتم الصوت' : 'تشغيل الصوت'}
        >
          {sfx ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </Button>

        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
          <div className="absolute inset-x-[-20%] bottom-[-40%] h-[55%] bg-[radial-gradient(ellipse_at_50%_0%,rgb(251_191_36/0.22),transparent_70%)]" />
        </div>

        <div className="relative mx-auto mb-3 flex h-[88px] items-center justify-center">
          <div className="absolute top-1/2 left-1/2 h-[110px] w-[110px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(99_102_241/0.3)_0%,transparent_68%)] animate-[pulseRing_3s_ease-in-out_infinite]" />
          <Search
            className="relative z-[2] animate-[magnifySweep_2.8s_ease-in-out_infinite] text-indigo-600 drop-shadow-[0_6px_8px_rgb(40_40_80/0.18)]"
            size={64}
            strokeWidth={1.75}
          />
        </div>

        <h1 className="relative font-display text-[clamp(1.55rem,5.5vw,2.05rem)] font-extrabold leading-snug tracking-tight text-ink">
          المحقق الصغير
        </h1>
        <p className="relative mt-2 text-[0.98rem] font-semibold leading-relaxed text-ink-soft">
          اقرأ التهمة والأدلة — من فعلها؟
        </p>

        <div className="relative mx-auto mt-3.5 flex flex-wrap items-center justify-center gap-2">
          <Badge variant="stat">
            مكتمل
            <strong className="font-display text-[1.05rem] text-indigo-700" dir="ltr">
              {progressFraction(done, riddles.length)}
            </strong>
          </Badge>
          <Badge variant="gold">
            إنجازات
            <strong className="font-display text-[1.05rem]">{toArabicDigits(achCount)}</strong>
          </Badge>
        </div>

        <div className="relative mt-5 flex flex-col gap-3">
          <Button type="button" onClick={playFromMenu} className={`w-full ${AMBER_CTA}`}>
            ابدأ اللغز
          </Button>
          <Button asChild className={`w-full py-4 ${INDIGO_CTA}`}>
            <Link to="/detective/levels">
              <Grid3x3 size={20} strokeWidth={2.25} aria-hidden />
              اختر اللغز
            </Link>
          </Button>
          <Button
            asChild
            variant="soft"
            className={`w-full py-[14px] text-[1.05rem] ${AMBER_SOFT} bg-amber-50/90`}
          >
            <Link to="/detective/daily">
              <CalendarDays size={20} strokeWidth={2.25} aria-hidden />
              لغز اليوم
              {todayDone ? (
                <span className="rounded-lg bg-leaf/15 px-2 py-0.5 text-[0.75rem] text-leaf">✓</span>
              ) : null}
            </Link>
          </Button>
          <Button asChild variant="soft" className="w-full py-[14px] text-[1.05rem]">
            <Link to="/detective/how-to-play">
              <BookOpen size={20} strokeWidth={2.25} aria-hidden />
              كيف تلعب
            </Link>
          </Button>
          <Button asChild variant="soft" className={`w-full py-[14px] text-[1.05rem] ${AMBER_SOFT}`}>
            <Link to="/detective/achievements">
              <Trophy size={20} strokeWidth={2.25} aria-hidden />
              الإنجازات
            </Link>
          </Button>
          <HomeLink />
        </div>
      </Card>
    </section>
  );
}