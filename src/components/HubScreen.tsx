import { Droplets, Package, Puzzle, Rabbit, Search, Shapes, Volume2, VolumeX } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { BOX_LEVELS } from '../boxpusher/levels';
import { useBoxPusherStore } from '../boxpusher/store';
import { LEVELS, MAIN_LEVEL_COUNT } from '../constants';
import { DETECTIVE_CASES } from '../detective/cases';
import { useDetectiveStore } from '../detective/store';
import { PATTERN_LEVELS } from '../patterns/levels';
import { usePatternStore } from '../patterns/store';
import { useGameStore } from '../store/gameStore';
import { useSettingsStore } from '../store/settingsStore';
import { UNBLOCK_LEVELS } from '../unblock/levels';
import { useUnblockStore } from '../unblock/store';
import { progressFraction, toArabicDigits } from '../utils/digits';
import { WATER_SORT_LEVELS } from '../watersort/levels';
import { useWaterSortStore } from '../watersort/store';

export function HubScreen() {
  const mazeUnlocked = useGameStore((s) => s.unlocked);
  const mazeBest = useGameStore((s) => s.best);
  const unblockUnlocked = useUnblockStore((s) => s.unlocked);
  const unblockStars = useUnblockStore((s) => s.stars);
  const patternUnlocked = usePatternStore((s) => s.unlocked);
  const patternCompleted = usePatternStore((s) => s.completed);
  const detectiveUnlocked = useDetectiveStore((s) => s.unlocked);
  const detectiveCompleted = useDetectiveStore((s) => s.completed);
  const waterUnlocked = useWaterSortStore((s) => s.unlocked);
  const waterBest = useWaterSortStore((s) => s.best);
  const boxUnlocked = useBoxPusherStore((s) => s.unlocked);
  const boxBest = useBoxPusherStore((s) => s.bestMoves);
  const sfx = useSettingsStore((s) => s.sfx);
  const toggleSfx = useSettingsStore((s) => s.toggleSfx);

  const mazeDone = Object.keys(mazeBest).filter((k) => {
    const i = Number(k);
    return Number.isFinite(i) && i < MAIN_LEVEL_COUNT && mazeBest[k] != null;
  }).length;

  const unblockDone = Object.keys(unblockStars).length;
  const mainUnblock = UNBLOCK_LEVELS.length;
  const patternDone = Object.keys(patternCompleted).length;
  const mainPatterns = PATTERN_LEVELS.length;
  const detectiveDone = Object.keys(detectiveCompleted).length;
  const mainDetective = DETECTIVE_CASES.length;
  const waterDone = Object.keys(waterBest).length;
  const mainWater = WATER_SORT_LEVELS.length;
  const boxDone = Object.keys(boxBest).length;
  const mainBox = BOX_LEVELS.length;

  return (
    <section className="flex w-full animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <Card className="px-5 pb-7 pt-7 text-center">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={toggleSfx}
          className="absolute start-4 top-4"
          aria-label={sfx ? 'اطفي الصوت' : 'شغّل الصوت'}
        >
          {sfx ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </Button>

        <h1 className="font-display text-[clamp(1.55rem,5.5vw,2.05rem)] font-extrabold leading-snug tracking-tight text-ink">
          ألعاب المغامرة
        </h1>
        <p className="mt-2 text-[0.98rem] font-semibold leading-relaxed text-ink-soft">
          اختار لعبة ويلا نبدأ!
        </p>

        <div className="mt-5 flex flex-col gap-3">
          <Link
            to="/maze"
            className="group relative overflow-hidden rounded-2xl border-2 border-leaf-soft/60 bg-linear-to-b from-[#f4fff6] to-[#e4f8e8] px-4 py-5 text-start shadow-[0_4px_0_rgb(47_158_91/0.22)] transition hover:-translate-y-px hover:brightness-105 active:translate-y-[2px]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-leaf/15 text-leaf">
                <Rabbit size={32} strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-[1.2rem] font-extrabold text-ink">
                  مغامرة الأرنب في المتاهة
                </div>
                <p className="mt-0.5 text-[0.85rem] font-semibold text-ink-soft">
                  ساعد الأرنب يوصل لجزرته!
                </p>
                <p className="mt-1.5 text-[0.78rem] font-bold text-leaf">
                  <span dir="ltr">{progressFraction(mazeDone, MAIN_LEVEL_COUNT)}</span> خلصتها ·
                  مفتوح{' '}
                  {toArabicDigits(Math.min(mazeUnlocked, LEVELS.filter((l) => !l.bonus).length))}
                </p>
              </div>
            </div>
          </Link>

          <Link
            to="/unblock"
            className="group relative overflow-hidden rounded-2xl border-2 border-accent/50 bg-linear-to-b from-[#fff8f0] to-[#ffe8d4] px-4 py-5 text-start shadow-[0_4px_0_rgb(196_90_24/0.2)] transition hover:-translate-y-px hover:brightness-105 active:translate-y-[2px]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                <Puzzle size={32} strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-[1.2rem] font-extrabold text-ink">حرّرها</div>
                <p className="mt-0.5 text-[0.85rem] font-semibold text-ink-soft">
                  حرّك المكعبات وافتح طريق الخروج!
                </p>
                <p className="mt-1.5 text-[0.78rem] font-bold text-accent-deep">
                  <span dir="ltr">{progressFraction(unblockDone, mainUnblock)}</span> خلصتها ·
                  مفتوح {toArabicDigits(unblockUnlocked)}
                </p>
              </div>
            </div>
          </Link>

          <Link
            to="/patterns"
            className="group relative overflow-hidden rounded-2xl border-2 border-sky-400/50 bg-linear-to-b from-[#f0f9ff] to-[#e0e7ff] px-4 py-5 text-start shadow-[0_4px_0_rgb(56_140_180/0.2)] transition hover:-translate-y-px hover:brightness-105 active:translate-y-[2px]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-600">
                <Shapes size={32} strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-[1.2rem] font-extrabold text-ink">سيّد الأنماط</div>
                <p className="mt-0.5 text-[0.85rem] font-semibold text-ink-soft">
                  اكتشف القاعدة وكمل السلسلة!
                </p>
                <p className="mt-1.5 text-[0.78rem] font-bold text-sky-700">
                  <span dir="ltr">{progressFraction(patternDone, mainPatterns)}</span> خلصتها ·
                  مفتوح {toArabicDigits(Math.min(patternUnlocked, mainPatterns))}
                </p>
              </div>
            </div>
          </Link>

          <Link
            to="/detective"
            className="group relative overflow-hidden rounded-2xl border-2 border-amber-400/50 bg-linear-to-b from-[#fffbeb] to-[#e0e7ff] px-4 py-5 text-start shadow-[0_4px_0_rgb(180_120_40/0.2)] transition hover:-translate-y-px hover:brightness-105 active:translate-y-[2px]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-700">
                <Search size={32} strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-[1.2rem] font-extrabold text-ink">
                  المحقق الصغير
                </div>
                <p className="mt-0.5 text-[0.85rem] font-semibold text-ink-soft">
                  اجمع الأدلة وحل الألغاز!
                </p>
                <p className="mt-1.5 text-[0.78rem] font-bold text-amber-800">
                  <span dir="ltr">{progressFraction(detectiveDone, mainDetective)}</span> خلصتها ·
                  مفتوح {toArabicDigits(Math.min(detectiveUnlocked, mainDetective))}
                </p>
              </div>
            </div>
          </Link>

          <Link
            to="/watersort"
            className="group relative overflow-hidden rounded-2xl border-2 border-teal-400/50 bg-linear-to-b from-[#ecfeff] to-[#ccfbf1] px-4 py-5 text-start shadow-[0_4px_0_rgb(15_118_110/0.2)] transition hover:-translate-y-px hover:brightness-105 active:translate-y-[2px]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-teal-500/15 text-teal-700">
                <Droplets size={32} strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-[1.2rem] font-extrabold text-ink">فرز الألوان</div>
                <p className="mt-0.5 text-[0.85rem] font-semibold text-ink-soft">
                  صُبّ الألوان لحد ما كل لون يبقى لوحده!
                </p>
                <p className="mt-1.5 text-[0.78rem] font-bold text-teal-800">
                  <span dir="ltr">{progressFraction(waterDone, mainWater)}</span> خلصتها · مفتوح{' '}
                  {toArabicDigits(Math.min(waterUnlocked, mainWater))}
                </p>
              </div>
            </div>
          </Link>

          <Link
            to="/boxpusher"
            className="group relative overflow-hidden rounded-2xl border-2 border-violet-400/50 bg-linear-to-b from-[#f5f3ff] to-[#ede9fe] px-4 py-5 text-start shadow-[0_4px_0_rgb(109_40_217/0.2)] transition hover:-translate-y-px hover:brightness-105 active:translate-y-[2px]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-700">
                <Package size={32} strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-[1.2rem] font-extrabold text-ink">
                  دفع الصناديق
                </div>
                <p className="mt-0.5 text-[0.85rem] font-semibold text-ink-soft">
                  زُق الصناديق لحد ما كل صندوق يوصل مكانه!
                </p>
                <p className="mt-1.5 text-[0.78rem] font-bold text-violet-800">
                  <span dir="ltr">{progressFraction(boxDone, mainBox)}</span> خلصتها · مفتوح{' '}
                  {toArabicDigits(Math.min(boxUnlocked, mainBox))}
                </p>
              </div>
            </div>
          </Link>
        </div>
      </Card>
    </section>
  );
}
