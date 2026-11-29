import { useNavigate } from 'react-router';
import { HomeLink } from '@/components/BackLink';
import { Overlay } from '@/components/Overlay';
import { Button } from '@/components/ui/button';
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
    <Overlay labelledBy="det-fail-title" tone="detective">
      <div className="overlay-card w-full max-w-[340px] animate-[popIn_0.4s_var(--ease-spring)] rounded-[28px] border-2 border-white/85 bg-linear-to-b from-[#fff5f5] to-[#ffe8e8] px-[22px] pb-[22px] pt-7 text-center shadow-[0_18px_44px_rgb(0_0_0/0.22)]">
        <h2 id="det-fail-title" className="mb-2 font-display text-[1.5rem] font-extrabold text-ink">
          انتهت الجولة
        </h2>
        <p className="mb-5 text-[0.95rem] font-semibold leading-relaxed text-ink-soft">
          {failReason}
        </p>
        <div className="flex flex-col gap-2.5">
          <Button
            type="button"
            onClick={() => {
              hideFail();
              if (mode === 'marathon') startMarathon();
              else if (
                mode === 'timed' ||
                mode === 'perfect' ||
                mode === 'limited' ||
                mode === 'quick'
              ) {
                startChallenge(mode);
              } else {
                restart();
              }
            }}
            className="w-full bg-linear-to-b from-amber-400 to-amber-600 shadow-[0_4px_0_rgb(180_120_20)]"
          >
            حاول مجدداً
          </Button>
          <Button
            type="button"
            variant="soft"
            onClick={() => {
              hideFail();
              navigate('/detective');
            }}
            className="w-full"
          >
            القائمة
          </Button>
          <HomeLink onClick={() => hideFail()} />
        </div>
      </div>
    </Overlay>
  );
}