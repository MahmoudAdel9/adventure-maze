import { Smile } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { HomeLink } from '../../components/BackLink';
import { Overlay } from '../../components/Overlay';
import { useUnblockStore } from '../store';

export function UnblockFailOverlay() {
  const navigate = useNavigate();
  const reason = useUnblockStore((s) => s.failReason) || 'حاول مرة أخرى';
  const restart = useUnblockStore((s) => s.restart);
  const mode = useUnblockStore((s) => s.mode);

  return (
    <Overlay labelledBy="ub-fail-title" tone="unblock">
      <Card className="overlay-card w-full max-w-[340px] animate-[popIn_0.4s_var(--ease-spring)] rounded-[28px] border-2 border-white/85 bg-linear-to-b from-[#fffef9] to-[#ffe8d4] px-[22px] pb-[22px] pt-7 text-center shadow-[0_18px_44px_rgb(0_0_0/0.2)] backdrop-blur-none">
        <h2
          id="ub-fail-title"
          className="mb-2 inline-flex items-center justify-center gap-2 font-display text-[1.55rem] font-extrabold text-ink"
        >
          لا بأس!
          <Smile size={26} className="text-accent" aria-hidden />
        </h2>
        <p className="mb-5 text-[0.95rem] font-semibold text-ink-soft">{reason}</p>
        <p className="mb-5 text-[0.85rem] font-semibold text-ink-mute">
          يمكنك المحاولة من جديد — لا خسارة في التقدم.
        </p>
        <div className="flex flex-col gap-2.5">
          <Button type="button" className="w-full" onClick={() => restart()}>
            حاول مرة أخرى
          </Button>
          <Button
            type="button"
            variant="soft"
            className="w-full"
            onClick={() => navigate(mode === 'daily' ? '/unblock' : '/unblock/levels')}
          >
            رجوع
          </Button>
          <HomeLink />
        </div>
      </Card>
    </Overlay>
  );
}