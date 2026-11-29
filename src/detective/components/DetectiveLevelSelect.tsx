import { Lock } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { StarsRow } from '../../components/StarsRow';
import { toArabicDigits } from '../../utils/digits';
import { DIFFICULTY_LABELS, getRiddleCases } from '../cases';
import { useDetectiveStore } from '../store';
import type { Difficulty } from '../types';

const ORDER: Difficulty[] = ['beginner', 'easy', 'medium', 'hard', 'expert'];

export function DetectiveLevelSelect() {
  const navigate = useNavigate();
  const stars = useDetectiveStore((s) => s.stars);
  const completed = useDetectiveStore((s) => s.completed);
  const isUnlocked = useDetectiveStore((s) => s.isUnlocked);
  const riddles = getRiddleCases();

  return (
    <section className="flex animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <div className="rounded-[var(--radius-panel)] border border-white/70 bg-panel/90 p-5 shadow-[var(--shadow-panel)] backdrop-blur-md max-[760px]:p-3.5">
        <div className="mb-1 text-center">
          <h1 className="font-display text-[clamp(1.55rem,5.5vw,2.05rem)] font-extrabold text-ink max-[760px]:text-[1.4rem]">
            اختر اللغز
          </h1>
          <p className="mt-2 text-[0.98rem] font-semibold text-ink-soft">
            أكمل لغزاً لفتح التالي
          </p>
        </div>

        {ORDER.map((diff) => {
          const levels = riddles.filter((l) => l.difficulty === diff);
          if (!levels.length) return null;
          return (
            <div key={diff} className="mt-5">
              <h2 className="mb-2 text-center font-display text-[1.05rem] font-extrabold text-ink">
                {DIFFICULTY_LABELS[diff]}
              </h2>
              <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2" role="list">
                {levels.map((lvl) => {
                  const locked = !isUnlocked(lvl.index);
                  const starCount = stars[String(lvl.index)] || 0;
                  const done = !!completed[String(lvl.index)];
                  const displayNum = riddles.findIndex((c) => c.id === lvl.id) + 1;

                  return (
                    <div key={lvl.id} className="relative" role="listitem">
                      <button
                        type="button"
                        disabled={locked}
                        aria-label={
                          locked
                            ? `اللغز ${toArabicDigits(displayNum)} مقفل`
                            : `اللغز ${toArabicDigits(displayNum)}: ${lvl.title}`
                        }
                        onClick={() => {
                          if (!locked) navigate(`/detective/play/${lvl.index}`);
                        }}
                        className={[
                          'flex min-h-[72px] w-full items-center gap-3 rounded-2xl border-[2.5px] px-3.5 py-3 text-start transition duration-150',
                          locked
                            ? 'cursor-not-allowed border-[#c8cec4] bg-[#eef0ec] opacity-55'
                            : done
                              ? 'border-amber-300 bg-linear-to-b from-[#fffbeb] to-[#fef3c7] shadow-[0_3px_0_rgb(180_120_40/0.22)] hover:-translate-y-0.5'
                              : 'border-indigo-200 bg-linear-to-b from-[#eef2ff] to-[#e0e7ff] shadow-[0_3px_0_rgb(99_102_241/0.22)] hover:-translate-y-0.5',
                        ].join(' ')}
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/80 font-display text-[1.15rem] font-extrabold text-ink">
                          {locked ? (
                            <Lock size={20} className="text-ink-mute" />
                          ) : (
                            toArabicDigits(displayNum)
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-[1.05rem] font-extrabold text-ink">
                            {locked ? 'مقفلة' : lvl.title}
                          </p>
                          {!locked && <StarsRow count={starCount} size={13} />}
                        </div>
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
            to="/detective"
            className="rounded-2xl border border-[rgb(120_150_120/0.25)] bg-white/72 px-[18px] py-[15px] text-center font-display text-[1.12rem] font-bold text-ink shadow-[0_3px_0_rgb(80_110_80/0.12)] transition hover:brightness-105 active:translate-y-[3px]"
          >
            رجوع للقائمة
          </Link>
        </div>
      </div>
    </section>
  );
}
