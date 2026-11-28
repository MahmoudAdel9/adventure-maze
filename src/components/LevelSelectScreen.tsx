import { Lock } from 'lucide-react';
import { LEVELS } from '../constants';
import { useGameStore } from '../store/gameStore';
import { toArabicDigits } from '../utils/digits';
import { StarsRow } from './StarsRow';

export function LevelSelectScreen() {
  const best = useGameStore((s) => s.best);
  const stars = useGameStore((s) => s.stars);
  const unlocked = useGameStore((s) => s.unlocked);
  const startLevel = useGameStore((s) => s.startLevel);
  const setScreen = useGameStore((s) => s.setScreen);

  return (
    <section className="flex animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <div className="rounded-[var(--radius-panel)] border border-white/70 bg-panel/90 p-5 shadow-[var(--shadow-panel)] backdrop-blur-md max-[760px]:p-3.5">
        <div className="mb-1 text-center">
          <h1 className="font-display text-[clamp(1.55rem,5.5vw,2.05rem)] font-extrabold text-ink max-[760px]:text-[1.4rem]">
            اختيار المرحلة
          </h1>
          <p className="mt-2 text-[0.98rem] font-semibold text-ink-soft">
            أكمل مرحلة لفتح التالية
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 min-[420px]:grid-cols-4" role="list">
          {LEVELS.map((_, i) => {
            const locked = i >= unlocked;
            const bestScore = best[String(i)];
            const starCount = stars[String(i)] || 0;
            const complete = bestScore != null;

            return (
              <button
                key={i}
                type="button"
                disabled={locked}
                role="listitem"
                aria-label={
                  locked
                    ? `المرحلة ${toArabicDigits(i + 1)} مقفلة`
                    : `المرحلة ${toArabicDigits(i + 1)}`
                }
                onClick={() => {
                  if (!locked) startLevel(i);
                }}
                className={[
                  'flex min-h-24 flex-col items-center justify-center gap-1 rounded-2xl border-[2.5px] px-2 py-3.5 text-center transition duration-150',
                  'font-ui focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent/45',
                  locked
                    ? 'cursor-not-allowed border-[#c8cec4] bg-[#eef0ec] text-ink-mute opacity-55'
                    : complete
                      ? 'border-leaf-soft bg-linear-to-b from-[#f4fff6] to-[#e4f8e8] shadow-[0_3px_0_rgb(47_158_91/0.22)] hover:-translate-y-0.5 hover:scale-[1.03] hover:border-accent'
                      : 'border-sand-edge bg-linear-to-b from-[#fffef8] to-sand shadow-[0_3px_0_rgb(200_160_70/0.25)] hover:-translate-y-0.5 hover:scale-[1.03] hover:border-accent hover:shadow-[0_6px_0_rgb(200_100_40/0.2)]',
                ].join(' ')}
              >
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
                    ? `أفضل: ${toArabicDigits(bestScore)}`
                    : locked
                      ? 'مقفلة'
                      : 'جديدة'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => setScreen('menu')}
            className="rounded-2xl border border-[rgb(120_150_120/0.25)] bg-white/72 px-[18px] py-[15px] font-display text-[1.12rem] font-bold text-ink shadow-[0_3px_0_rgb(80_110_80/0.12)] transition hover:brightness-105 active:translate-y-[3px] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent/45"
          >
            رجوع للقائمة
          </button>
        </div>
      </div>
    </section>
  );
}
