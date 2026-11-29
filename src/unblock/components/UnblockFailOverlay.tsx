import { Smile } from 'lucide-react';
import { useNavigate } from 'react-router';
import { HomeLink } from '../../components/BackLink';
import { useUnblockStore } from '../store';

export function UnblockFailOverlay() {
  const navigate = useNavigate();
  const reason = useUnblockStore((s) => s.failReason) || 'حاول مرة أخرى';
  const restart = useUnblockStore((s) => s.restart);
  const mode = useUnblockStore((s) => s.mode);

  return (
    <div
      className="fixed inset-0 z-50 flex animate-[fadeOverlay_0.25s_ease] items-center justify-center bg-[rgb(22_48_32/0.45)] p-4 backdrop-blur-[4px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ub-fail-title"
    >
      <div className="w-full max-w-[340px] animate-[popIn_0.4s_var(--ease-spring)] rounded-[28px] border-2 border-white/85 bg-linear-to-b from-[#fffef9] to-[#ffe8d4] px-[22px] pb-[22px] pt-7 text-center shadow-[0_18px_44px_rgb(0_0_0/0.2)]">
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
          <button
            type="button"
            onClick={() => restart()}
            className="rounded-2xl bg-linear-to-b from-accent-hot to-accent px-[18px] py-[15px] font-display text-[1.12rem] font-bold text-white shadow-[0_4px_0_var(--color-accent-deep)] transition active:translate-y-[3px]"
          >
            حاول مرة أخرى
          </button>
          <button
            type="button"
            onClick={() => navigate(mode === 'daily' ? '/unblock' : '/unblock/levels')}
            className="rounded-2xl border border-[rgb(120_150_120/0.25)] bg-white/72 px-[18px] py-[15px] font-display text-[1.12rem] font-bold text-ink shadow-[0_3px_0_rgb(80_110_80/0.12)] transition active:translate-y-[3px]"
          >
            رجوع
          </button>
          <HomeLink />
        </div>
      </div>
    </div>
  );
}
