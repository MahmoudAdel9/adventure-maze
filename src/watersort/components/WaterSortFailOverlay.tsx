import { Frown } from 'lucide-react';
import { HomeLink } from '@/components/BackLink';
import { Overlay } from '@/components/Overlay';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useWaterSortStore } from '../store';

export function WaterSortFailOverlay() {
  const failReason = useWaterSortStore((s) => s.failReason);
  const mode = useWaterSortStore((s) => s.mode);
  const history = useWaterSortStore((s) => s.history);
  const restart = useWaterSortStore((s) => s.restart);
  const undo = useWaterSortStore((s) => s.undo);
  const hideFail = useWaterSortStore((s) => s.hideFail);

  const canUndo = mode !== 'noUndo' && history.length > 0;

  return (
    <Overlay labelledBy="ws-fail-title" tone="watersort">
      <Card className="overlay-card w-full max-w-[340px] animate-[popIn_0.4s_var(--ease-spring)] rounded-[28px] border-2 border-white/85 bg-linear-to-b from-[#fff5f5] to-[#ffe4e4] px-5 pb-5 pt-6 text-center shadow-[0_18px_44px_rgb(0_0_0/0.22)] backdrop-blur-none">
        <Frown className="mx-auto mb-2 text-coral" size={40} />
        <h2 id="ws-fail-title" className="font-display text-[1.55rem] font-extrabold text-ink">
          حاول مرة أخرى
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
            إعادة المحاولة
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
              تراجع عن آخر حركة
            </Button>
          )}
          <HomeLink onClick={() => hideFail()} />
        </div>
      </Card>
    </Overlay>
  );
}
