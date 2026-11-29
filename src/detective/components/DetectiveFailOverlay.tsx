import { useNavigate } from 'react-router';
import { HomeLink } from '../../components/BackLink';
import { useDetectiveStore } from '../store';

export function DetectiveFailOverlay() {
  const navigate = useNavigate();
  const failReason = useDetectiveStore((s) => s.failReason)!;
  const hideFail = useDetectiveStore((s) => s.hideFail);
  const restart = useDetectiveStore((s) => s.restart);
  const mode = useDetectiveStore((s) => s.mode);
  const startChallenge = useDetectiveStore((s) => s.startChallenge);
  const startMarathon = useDetectiveStore((s) => s.startMarathon);

  return (
    <div
      className="fixed inset-0 z-50 flex animate-[fadeOverlay_0.25s_ease] items-center justify-center bg-[rgb(40_30_60/0.52)] p-4 backdrop-blur-[5px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="det-fail-title"
    >
      <div className="w-full max-w-[340px] animate-[popIn_0.4s_var(--ease-spring)] rounded-[28px] border-2 border-white/85 bg-linear-to-b from-[#fff5f5] to-[#ffe8e8] px-[22px] pb-[22px] pt-7 text-center shadow-[0_18px_44px_rgb(0_0_0/0.22)]">
        <h2 id="det-fail-title" className="mb-2 font-display text-[1.5rem] font-extrabold text-ink">
          انتهت الجولة
        </h2>
        <p className="mb-5 text-[0.95rem] font-semibold leading-relaxed text-ink-soft">
          {failReason}
        </p>
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              hideFail();
              if (mode === 'marathon') startMarathon();
              else if (mode === 'timed' || mode === 'perfect' || mode === 'limited' || mode === 'quick') {
                startChallenge(mode);
              } else {
                restart();
              }
            }}
            className="rounded-2xl bg-linear-to-b from-amber-400 to-amber-600 px-[18px] py-[15px] font-display text-[1.12rem] font-bold text-white shadow-[0_4px_0_rgb(180_120_20)] transition active:translate-y-[3px]"
          >
            حاول مجدداً
          </button>
          <button
            type="button"
            onClick={() => {
              hideFail();
              navigate('/detective');
            }}
            className="rounded-2xl border border-[rgb(120_150_120/0.25)] bg-white/72 px-[18px] py-[15px] font-display text-[1.12rem] font-bold text-ink shadow-[0_3px_0_rgb(80_110_80/0.12)] transition active:translate-y-[3px]"
          >
            القائمة
          </button>
          <HomeLink onClick={() => hideFail()} />
        </div>
      </div>
    </div>
  );
}
