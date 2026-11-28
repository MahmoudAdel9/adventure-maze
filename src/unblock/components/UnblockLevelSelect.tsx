import { Clock, Lock, Sparkles, Target, Timer } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { StarsRow } from '../../components/StarsRow';
import { toArabicDigits } from '../../utils/digits';
import { DIFFICULTY_LABELS, UNBLOCK_LEVELS } from '../levels';
import { useUnblockStore } from '../store';
import type { ChallengeMode, Difficulty } from '../types';

const ORDER: Difficulty[] = ['beginner', 'easy', 'medium', 'hard', 'expert'];

export function UnblockLevelSelect() {
  const navigate = useNavigate();
  const best = useUnblockStore((s) => s.best);
  const stars = useUnblockStore((s) => s.stars);
  const isUnlocked = useUnblockStore((s) => s.isUnlocked);
  const [sheetFor, setSheetFor] = useState<number | null>(null);

  const openChallenge = (mode: ChallengeMode) => {
    if (sheetFor == null) return;
    setSheetFor(null);
    navigate(`/unblock/challenge/${mode}/${sheetFor}`);
  };

  return (
    <section className="flex animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <div className="rounded-[var(--radius-panel)] border border-white/70 bg-panel/90 p-5 shadow-[var(--shadow-panel)] backdrop-blur-md max-[760px]:p-3.5">
        <div className="mb-1 text-center">
          <h1 className="font-display text-[clamp(1.55rem,5.5vw,2.05rem)] font-extrabold text-ink max-[760px]:text-[1.4rem]">
            اختيار المرحلة
          </h1>
          <p className="mt-2 text-[0.98rem] font-semibold text-ink-soft">
            أكمل مرحلة لفتح التالية · اضغط ⚡ للتحديات
          </p>
        </div>

        {ORDER.map((diff) => {
          const levels = UNBLOCK_LEVELS.filter((l) => l.difficulty === diff);
          if (!levels.length) return null;
          return (
            <div key={diff} className="mt-5">
              <h2 className="mb-2 text-center font-display text-[1.05rem] font-extrabold text-ink">
                {DIFFICULTY_LABELS[diff]}
              </h2>
              <div className="grid grid-cols-2 gap-3 min-[420px]:grid-cols-3" role="list">
                {levels.map((lvl) => {
                  const locked = !isUnlocked(lvl.index);
                  const bestScore = best[String(lvl.index)];
                  const starCount = stars[String(lvl.index)] || 0;
                  const complete = bestScore != null;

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
                          if (!locked) navigate(`/unblock/play/${lvl.index}`);
                        }}
                        className={[
                          'flex min-h-24 w-full flex-col items-center justify-center gap-1 rounded-2xl border-[2.5px] px-2 py-3.5 text-center transition duration-150',
                          locked
                            ? 'cursor-not-allowed border-[#c8cec4] bg-[#eef0ec] opacity-55'
                            : complete
                              ? 'border-leaf-soft bg-linear-to-b from-[#f4fff6] to-[#e4f8e8] shadow-[0_3px_0_rgb(47_158_91/0.22)] hover:-translate-y-0.5'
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
                        <span className="text-[0.7rem] font-semibold text-ink-mute">
                          {bestScore != null
                            ? `أفضل: ${toArabicDigits(bestScore)}`
                            : locked
                              ? 'مقفلة'
                              : 'جديدة'}
                        </span>
                      </button>
                      {!locked && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSheetFor(lvl.index);
                          }}
                          className="absolute -end-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full border border-amber-300 bg-amber-50 text-amber-800 shadow-sm"
                          aria-label="تحديات"
                        >
                          <Sparkles size={14} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        <div className="mt-5 flex flex-col gap-2.5">
          <Link
            to="/unblock"
            className="rounded-2xl border border-[rgb(120_150_120/0.25)] bg-white/72 px-[18px] py-[15px] text-center font-display text-[1.12rem] font-bold text-ink shadow-[0_3px_0_rgb(80_110_80/0.12)] transition hover:brightness-105 active:translate-y-[3px]"
          >
            رجوع للقائمة
          </Link>
        </div>
      </div>

      {sheetFor != null && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[rgb(22_48_32/0.45)] p-4 backdrop-blur-[3px] sm:items-center"
          role="dialog"
          aria-modal="true"
          onClick={() => setSheetFor(null)}
        >
          <div
            className="w-full max-w-[360px] animate-[popIn_0.35s_var(--ease-spring)] rounded-[24px] border-2 border-white/85 bg-panel p-5 shadow-[0_16px_40px_rgb(0_0_0/0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mb-1 text-center font-display text-[1.25rem] font-extrabold text-ink">
              تحديات المرحلة {toArabicDigits(sheetFor + 1)}
            </h3>
            <p className="mb-4 text-center text-[0.85rem] font-semibold text-ink-mute">
              اختر تحدياً إضافياً
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => openChallenge('limited')}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-sky-300/50 bg-sky-50 px-4 py-3.5 font-display font-bold text-sky-900"
              >
                <Target size={18} /> محدود الحركات
              </button>
              <button
                type="button"
                onClick={() => openChallenge('perfect')}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-leaf/40 bg-[#eefaf1] px-4 py-3.5 font-display font-bold text-leaf-deep"
              >
                <Sparkles size={18} /> حل مثالي
              </button>
              <button
                type="button"
                onClick={() => openChallenge('timed')}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-accent/40 bg-[#fff4ec] px-4 py-3.5 font-display font-bold text-accent-deep"
              >
                <Timer size={18} /> سباق الوقت
              </button>
              <button
                type="button"
                onClick={() => setSheetFor(null)}
                className="rounded-2xl border border-[rgb(120_150_120/0.25)] bg-white/72 px-4 py-3 font-display font-bold text-ink"
              >
                إلغاء
              </button>
            </div>
            <p className="mt-3 flex items-center justify-center gap-1 text-[0.72rem] font-semibold text-ink-mute">
              <Clock size={12} /> التحديات اختيارية ولا تقفل المراحل
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
