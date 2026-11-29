import {
  BookOpen,
  CalendarDays,
  Grid3x3,
  Puzzle,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { HomeLink } from '../../components/BackLink';
import { useSettingsStore } from '../../store/settingsStore';
import { progressFraction, toArabicDigits } from '../../utils/digits';
import { getDailyDateKey } from '../daily';
import { UNBLOCK_LEVELS } from '../levels';
import { useUnblockStore } from '../store';

export function UnblockMenu() {
  const navigate = useNavigate();
  const unlocked = useUnblockStore((s) => s.unlocked);
  const best = useUnblockStore((s) => s.best);
  const daily = useUnblockStore((s) => s.daily);
  const achievements = useUnblockStore((s) => s.achievements);
  const sfx = useSettingsStore((s) => s.sfx);
  const toggleSfx = useSettingsStore((s) => s.toggleSfx);

  const completed = Object.keys(best).length;
  const achCount = Object.values(achievements).filter(Boolean).length;
  const todayDone = !!daily[getDailyDateKey()];

  const playFromMenu = () => {
    let start = Math.min(unlocked - 1, UNBLOCK_LEVELS.length - 1);
    for (let i = 0; i < unlocked; i++) {
      if (best[String(i)] == null) {
        start = i;
        break;
      }
    }
    navigate(`/unblock/play/${start}`);
  };

  return (
    <section className="flex w-full animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <Card className="text-center">
        <CardContent className="relative px-5 pb-8 pt-7">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleSfx}
            className="absolute start-4 top-4 border border-sand-edge/45 bg-white/70"
            aria-label={sfx ? 'كتم الصوت' : 'تشغيل الصوت'}
          >
            {sfx ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </Button>

          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
            <div className="absolute inset-x-[-20%] bottom-[-40%] h-[55%] bg-[radial-gradient(ellipse_at_50%_0%,rgb(255_122_47/0.22),transparent_70%)]" />
          </div>

          <div className="relative mx-auto mb-3 flex h-[88px] items-center justify-center">
            <div className="absolute top-1/2 left-1/2 h-[110px] w-[110px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(255_200_80/0.35)_0%,transparent_68%)] animate-[pulseRing_3s_ease-in-out_infinite]" />
            <Puzzle
              className="relative z-[2] animate-[bounceSoft_2.4s_ease-in-out_infinite] text-accent drop-shadow-[0_6px_8px_rgb(40_70_40/0.18)]"
              size={64}
              strokeWidth={1.75}
            />
          </div>

          <h1 className="relative font-display text-[clamp(1.55rem,5.5vw,2.05rem)] font-extrabold leading-snug tracking-tight text-ink">
            حرّرها
          </h1>
          <p className="relative mt-2 text-[0.98rem] font-semibold leading-relaxed text-ink-soft">
            حرّك المكعبات وافتح الطريق للمكعب الأحمر!
          </p>

          <div className="relative mx-auto mt-3.5 flex flex-wrap items-center justify-center gap-2">
            <Badge variant="stat">
              مكتمل
              <strong className="font-display text-[1.05rem] text-accent" dir="ltr">
                {progressFraction(completed, UNBLOCK_LEVELS.length)}
              </strong>
            </Badge>
            <Badge variant="gold">
              إنجازات
              <strong className="font-display text-[1.05rem]">{toArabicDigits(achCount)}</strong>
            </Badge>
          </div>

          <div className="relative mt-5 flex flex-col gap-3">
            <Button type="button" onClick={playFromMenu} className="w-full">
              ابدأ اللعب
            </Button>
            <Button asChild variant="success" className="w-full py-4">
              <Link to="/unblock/levels">
                <Grid3x3 size={20} strokeWidth={2.25} aria-hidden />
                اختر المرحلة
              </Link>
            </Button>
            <Button
              asChild
              variant="soft"
              className="w-full border-sky-300/45 bg-sky-50/90 py-[14px] text-[1.05rem] text-sky-900 shadow-[0_3px_0_rgb(56_140_180/0.15)]"
            >
              <Link to="/unblock/daily">
                <CalendarDays size={20} strokeWidth={2.25} aria-hidden />
                لغز اليوم
                {todayDone ? (
                  <span className="rounded-lg bg-leaf/15 px-2 py-0.5 text-[0.75rem] text-leaf">
                    ✓
                  </span>
                ) : null}
              </Link>
            </Button>
            <Button
              asChild
              variant="soft"
              className="w-full border-amber-300/45 bg-amber-50/80 py-[14px] text-[1.05rem] text-amber-900 shadow-[0_3px_0_rgb(180_120_40/0.15)]"
            >
              <Link to="/unblock/achievements">
                <Trophy size={20} strokeWidth={2.25} aria-hidden />
                الإنجازات
              </Link>
            </Button>
            <Button asChild variant="soft" className="w-full py-[14px] text-[1.05rem]">
              <Link to="/unblock/how-to-play">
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