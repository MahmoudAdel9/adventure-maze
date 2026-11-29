import { useNavigate } from 'react-router';
import { HomeLink } from '../../components/BackLink';
import { toArabicDigits } from '../../utils/digits';
import { usePatternStore } from '../store';

export function PatternFailOverlay() {
  const navigate = useNavigate();
  const failReason = usePatternStore((s) => s.failReason)!;
  const session = usePatternStore((s) => s.session);
  const hideFail = usePatternStore((s) => s.hideFail);
  const startChallenge = usePatternStore((s) => s.startChallenge);

  const score = session?.score ?? 0;
  const mode = session?.mode;

  return (
    <div
      className="fixed inset-0 z-50 flex animate-[fadeOverlay_0.25s_ease] items-center justify-center bg-[rgb(22_40_60/0.52)] p-4 backdrop-blur-[5px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-[340px] animate-[popIn_0.4s_var(--ease-spring)] rounded-[28px] border-2 border-white/85 bg-linear-to-b from-[#fffef9] to-[#ffe8e0] px-5 py-7 text-center shadow-[0_18px_44px_rgb(0_0_0/0.22)]">
        <h2 className="mb-2 font-display text-[1.55rem] font-extrabold text-ink">انتهى التحدي</h2>
        <p className="mb-1 text-[0.95rem] font-semibold text-ink-soft">{failReason}</p>
        {session && (
          <p className="mb-4 font-display text-[1.2rem] font-bold text-sky-700">
            النتيجة: {toArabicDigits(score)}
          </p>
        )}
        <div className="flex flex-col gap-2.5">
          {mode && mode !== 'daily' && mode !== 'normal' && (
            <button
              type="button"
              onClick={() => {
                hideFail();
                startChallenge(mode);
              }}
              className="rounded-2xl bg-linear-to-b from-sky-400 to-sky-600 px-[18px] py-[14px] font-display text-[1.05rem] font-bold text-white shadow-[0_4px_0_rgb(3_105_161)]"
            >
              حاول مجدداً
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              hideFail();
              navigate('/patterns');
            }}
            className="rounded-2xl border border-[rgb(120_150_120/0.25)] bg-white/72 px-[18px] py-[14px] font-display text-[1.05rem] font-bold text-ink"
          >
            القائمة
          </button>
          <HomeLink onClick={() => hideFail()} />
        </div>
      </div>
    </div>
  );
}
