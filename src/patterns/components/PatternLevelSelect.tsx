import { Lock } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { StarsRow } from '../../components/StarsRow';
import { toArabicDigits } from '../../utils/digits';
import { CATEGORY_LABELS, DIFFICULTY_LABELS, PATTERN_LEVELS } from '../levels';
import { usePatternStore } from '../store';
import type { Difficulty } from '../types';

const ORDER: Difficulty[] = ['beginner', 'easy', 'medium', 'hard', 'expert'];

export function PatternLevelSelect() {
  const navigate = useNavigate();
  const stars = usePatternStore((s) => s.stars);
  const completed = usePatternStore((s) => s.completed);
  const isUnlocked = usePatternStore((s) => s.isUnlocked);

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

        {ORDER.map((diff) => {
          const levels = PATTERN_LEVELS.filter((l) => l.difficulty === diff);
          if (!levels.length) return null;
          return (
            <div key={diff} className="mt-5">
              <h2 className="mb-2 text-center font-display text-[1.05rem] font-extrabold text-ink">
                {DIFFICULTY_LABELS[diff]}
              </h2>
              <div className="grid grid-cols-2 gap-3 min-[420px]:grid-cols-3" role="list">
                {levels.map((lvl) => {
                  const locked = !isUnlocked(lvl.index);
                  const starCount = stars[String(lvl.index)] || 0;
                  const done = !!completed[String(lvl.index)];

                  return (
                    <div key={lvl.id} className="relative" role="listitem">
                      <button
                        type="button"
                        disabled={locked}
                        aria-label={
                          locked
                            ? `المرحلة ${toArabicDigits(lvl.index + 1)} مقفلة`
                            : `المرحلة ${toArabicDigits(lvl.index + 1)}`
                        }
                        onClick={() => {
                          if (!locked) navigate(`/patterns/play/${lvl.index}`);
                        }}
                        className={[
                          'flex min-h-24 w-full flex-col items-center justify-center gap-1 rounded-2xl border-[2.5px] px-2 py-3.5 text-center transition duration-150',
                          locked
                            ? 'cursor-not-allowed border-[#c8cec4] bg-[#eef0ec] opacity-55'
                            : done
                              ? 'border-sky-300 bg-linear-to-b from-[#f0f9ff] to-[#e0f2fe] shadow-[0_3px_0_rgb(56_140_180/0.22)] hover:-translate-y-0.5'
                              : 'border-sand-edge bg-linear-to-b from-[#fffef8] to-sand shadow-[0_3px_0_rgb(200_160_70/0.25)] hover:-translate-y-0.5',
                        ].join(' ')}
                      >
                        <span className="font-display text-[1.45rem] font-extrabold text-ink">
                          {locked ? (
                            <Lock size={24} className="mx-auto text-ink-mute" />
                          ) : (
                            toArabicDigits(lvl.index + 1)
                          )}
                        </span>
                        {!locked && <StarsRow count={starCount} size={13} />}
                        <span className="text-[0.68rem] font-semibold text-ink-mute">
                          {locked ? 'مقفلة' : CATEGORY_LABELS[lvl.category]}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        <div className="mt-5 flex flex-col gap-2.5">
          <Link
            to="/patterns"
            className="rounded-2xl border border-[rgb(120_150_120/0.25)] bg-white/72 px-[18px] py-[15px] text-center font-display text-[1.12rem] font-bold text-ink shadow-[0_3px_0_rgb(80_110_80/0.12)] transition hover:brightness-105 active:translate-y-[3px]"
          >
            رجوع للقائمة
          </Link>
        </div>
      </div>
    </section>
  );
}
