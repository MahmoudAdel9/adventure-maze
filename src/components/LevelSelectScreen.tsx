import { Lock, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { LEVELS, MAIN_LEVEL_COUNT } from '../constants';
import { useGameStore } from '../store/gameStore';
import { toArabicDigits } from '../utils/digits';
import { BackLink, HomeLink } from './BackLink';
import { StarsRow } from './StarsRow';

const levelTileBtn =
  'h-auto min-h-24 w-full flex-col gap-1 whitespace-normal rounded-2xl border-[2.5px] px-2 py-3.5 text-center font-ui shadow-none hover:bg-transparent hover:text-inherit disabled:opacity-55';

export function LevelSelectScreen() {
  const navigate = useNavigate();
  const best = useGameStore((s) => s.best);
  const ratingStars = useGameStore((s) => s.ratingStars);
  const golden = useGameStore((s) => s.golden);
  const isLevelUnlocked = useGameStore((s) => s.isLevelUnlocked);
  const bonusUnlocked = useGameStore((s) => s.bonusUnlocked);

  return (
    <section className="flex animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <Card className="rounded-2xl p-3.5 min-[761px]:rounded-[var(--radius-panel)] min-[761px]:p-5">
        <div className="mb-1 text-center">
          <h1 className="font-display text-[clamp(1.55rem,5.5vw,2.05rem)] font-extrabold text-ink max-[760px]:text-[1.4rem]">
            اختار المرحلة
          </h1>
          <p className="mt-2 text-[0.98rem] font-semibold text-ink-soft">
            خلّص مرحلة عشان تفتح اللي بعدها
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 min-[420px]:grid-cols-4" role="list">
          {LEVELS.filter((l) => !l.bonus).map((_, i) => {
            const locked = !isLevelUnlocked(i);
            const bestScore = best[String(i)];
            const starCount = ratingStars[String(i)] || 0;
            const complete = bestScore != null;
            const hasGolden = !!golden[String(i)];

            return (
              <Button
                key={i}
                type="button"
                variant="ghost"
                disabled={locked}
                role="listitem"
                aria-label={
                  locked
                    ? `المرحلة ${toArabicDigits(i + 1)} لسه مقفولة`
                    : `المرحلة ${toArabicDigits(i + 1)}`
                }
                onClick={() => {
                  if (!locked) navigate(`/maze/play/${i}`);
                }}
                className={[
                  levelTileBtn,
                  'relative transition duration-150',
                  locked
                    ? 'cursor-not-allowed border-[#c8cec4] bg-[#eef0ec] text-ink-mute'
                    : complete
                      ? 'border-leaf-soft bg-linear-to-b from-[#f4fff6] to-[#e4f8e8] shadow-[0_3px_0_rgb(47_158_91/0.22)] hover:-translate-y-0.5 hover:scale-[1.03] hover:border-accent'
                      : 'border-sand-edge bg-linear-to-b from-[#fffef8] to-sand shadow-[0_3px_0_rgb(200_160_70/0.25)] hover:-translate-y-0.5 hover:scale-[1.03] hover:border-accent hover:shadow-[0_6px_0_rgb(200_100_40/0.2)]',
                ].join(' ')}
              >
                {hasGolden && (
                  <Sparkles
                    size={14}
                    className="absolute end-2 top-2 text-amber-500"
                    aria-label="جزرة ذهبية"
                  />
                )}
                <span className="flex min-h-8 items-center justify-center font-display text-[1.55rem] font-extrabold leading-tight text-ink">
                  {locked ? (
                    <Lock size={26} strokeWidth={2.25} className="text-ink-mute" aria-hidden />
                  ) : (
                    toArabicDigits(i + 1)
                  )}
                </span>
                <span className="flex min-h-[1.15em] items-center justify-center">
                  {locked ? null : <StarsRow count={starCount} size={14} />}
                </span>
                <span className="mt-0.5 text-[0.72rem] font-semibold text-ink-mute">
                  {bestScore != null
                    ? `أحسن: ${toArabicDigits(bestScore)}`
                    : locked
                      ? 'مقفولة'
                      : 'جديدة'}
                </span>
              </Button>
            );
          })}
        </div>

        <div className="mt-5">
          <h2 className="mb-2 text-center font-display text-[1.1rem] font-extrabold text-ink">
            مراحل زيادة
          </h2>
          {!bonusUnlocked && (
            <p className="mb-3 text-center text-[0.85rem] font-semibold text-ink-mute">
              اجمع جزرتيْن ذهبيتين عشان تفتح الزيادة
            </p>
          )}
          <div className="grid grid-cols-2 gap-3" role="list">
            {LEVELS.filter((l) => l.bonus).map((cfg, bi) => {
              const i = MAIN_LEVEL_COUNT + bi;
              const locked = !isLevelUnlocked(i);
              const bestScore = best[String(i)];
              const starCount = ratingStars[String(i)] || 0;

              return (
                <Button
                  key={i}
                  type="button"
                  variant="ghost"
                  disabled={locked}
                  role="listitem"
                  onClick={() => {
                    if (!locked) navigate(`/maze/play/${i}`);
                  }}
                  className={[
                    levelTileBtn,
                    'transition',
                    locked
                      ? 'cursor-not-allowed border-[#c8cec4] bg-[#eef0ec]'
                      : 'border-amber-300 bg-linear-to-b from-[#fff9e8] to-[#ffe8b0] shadow-[0_3px_0_rgb(200_150_40/0.25)] hover:-translate-y-0.5',
                  ].join(' ')}
                >
                  <span className="font-display text-[1.2rem] font-extrabold">
                    {locked ? (
                      <Lock size={22} className="mx-auto text-ink-mute" />
                    ) : (
                      `زيادة ${toArabicDigits(bi + 1)}`
                    )}
                  </span>
                  {!locked && <StarsRow count={starCount} size={14} />}
                  <span className="text-[0.72rem] font-semibold text-ink-mute">
                    {bestScore != null ? `أحسن: ${toArabicDigits(bestScore)}` : locked ? 'مقفولة' : 'جديدة'}
                  </span>
                  <span className="sr-only">{cfg.cols}x{cfg.rows}</span>
                </Button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2.5">
          <BackLink to="/maze" />
          <HomeLink />
        </div>
      </Card>
    </section>
  );
}