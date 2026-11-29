import { Frown } from 'lucide-react';
import { HomeLink } from '@/components/BackLink';
import { Overlay } from '@/components/Overlay';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useBoxPusherStore } from '../store';

export function BoxPusherFailOverlay() {
  const failReason = useBoxPusherStore((s) => s.failReason);
  const mode = useBoxPusherStore((s) => s.mode);
  const history = useBoxPusherStore((s) => s.history);
  const restart = useBoxPusherStore((s) => s.restart);
  const undo = useBoxPusherStore((s) => s.undo);
  const hideFail = useBoxPusherStore((s) => s.hideFail);

  const canUndo = mode !== 'noUndo' && history.length > 0;

  return (
    <Overlay labelledBy="bp-fail-title" tone="boxpusher">
      <Card className="overlay-card w-full max-w-[340px] animate-[popIn_0.4s_var(--ease-spring)] rounded-[28px] border-2 border-white/85 bg-linear-to-b from-[#fff5f5] to-[#ffe4e4] px-5 pb-5 pt-6 text-center shadow-[0_18px_44px_rgb(0_0_0/0.22)] backdrop-blur-none">
        <Frown className="mx-auto mb-2 text-coral" size={40} />
        <h2 id="bp-fail-title" className="font-display text-[1.55rem] font-extrabold text-ink">
          حاول تاني
        </h2>
        <p className="mt-2 text-[0.98rem] font-semibold text-ink-soft">{failReason}</p>

        <div className="mt-4 flex flex-col gap-2.5">
          <Button
            type="button"
            className="w-full"
            onClick={() => {
              hideFail();
              restart();
            }}
          >
            ابدأ من الأول
          </Button>
          {canUndo && (
            <Button
              type="button"
              variant="soft"
              className="w-full"
              onClick={() => {
                hideFail();
                undo();
              }}
            >
              رجّع آخر حركة
            </Button>
          )}
          <HomeLink onClick={() => hideFail()} />
        </div>
      </Card>
    </Overlay>
  );
}
