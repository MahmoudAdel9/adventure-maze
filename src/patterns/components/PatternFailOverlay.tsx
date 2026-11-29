import { useNavigate } from 'react-router';
import { HomeLink } from '@/components/BackLink';
import { Overlay } from '@/components/Overlay';
import { Button } from '@/components/ui/button';
import { toArabicDigits } from '@/utils/digits';
import { usePatternStore } from '../store';

const skyPrimaryBtn =
  'w-full bg-linear-to-b from-sky-400 to-sky-600 text-white shadow-[0_4px_0_rgb(3_105_161)]';

export function PatternFailOverlay() {
  const navigate = useNavigate();
  const failReason = usePatternStore((s) => s.failReason)!;
  const session = usePatternStore((s) => s.session);
  const hideFail = usePatternStore((s) => s.hideFail);
  const startChallenge = usePatternStore((s) => s.startChallenge);

  const score = session?.score ?? 0;
  const mode = session?.mode;

  return (
    <Overlay labelledBy="pm-fail-title" tone="patterns">
      <div className="overlay-card w-full max-w-[340px] animate-[popIn_0.4s_var(--ease-spring)] rounded-[28px] border-2 border-white/85 bg-linear-to-b from-[#fffef9] to-[#ffe8e0] px-5 py-7 text-center shadow-[0_18px_44px_rgb(0_0_0/0.22)]">
        <h2
          id="pm-fail-title"
          className="mb-2 font-display text-[1.55rem] font-extrabold text-ink"
        >
          انتهى التحدي
        </h2>
        <p className="mb-1 text-[0.95rem] font-semibold text-ink-soft">{failReason}</p>
        {session && (
          <p className="mb-4 font-display text-[1.2rem] font-bold text-sky-700">
            النتيجة: {toArabicDigits(score)}
          </p>
        )}
        <div className="flex flex-col gap-2.5">
          {mode && mode !== 'daily' && mode !== 'normal' && (
            <Button
              type="button"
              onClick={() => {
                hideFail();
                startChallenge(mode);
              }}
              className={`${skyPrimaryBtn} py-[14px] text-[1.05rem]`}
            >
              حاول مجدداً
            </Button>
          )}
          <Button
            type="button"
            variant="soft"
            onClick={() => {
              hideFail();
              navigate('/patterns');
            }}
            className="py-[14px] text-[1.05rem]"
          >
            القائمة
          </Button>
          <HomeLink onClick={() => hideFail()} />
        </div>
      </div>
    </Overlay>
  );
}