import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router';

const FULL =
  'inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[rgb(120_150_120/0.25)] bg-white/72 px-[18px] py-[14px] font-display text-[1.05rem] font-bold text-ink shadow-[0_3px_0_rgb(80_110_80/0.12)] transition hover:brightness-105 active:translate-y-[3px]';

const MUTED =
  'inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[rgb(120_150_120/0.25)] bg-white/55 px-[18px] py-[14px] font-display text-[1.05rem] font-bold text-ink-soft shadow-[0_3px_0_rgb(80_110_80/0.12)] transition hover:brightness-105 active:translate-y-[3px]';

const ICON =
  'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sand-edge/45 bg-white/70 text-ink-soft transition hover:brightness-105 active:translate-y-[2px] max-[760px]:h-10 max-[760px]:w-10';

interface BackLinkProps {
  to: string;
  label?: string;
  className?: string;
}

/** Full-width back control. Chevron points right (physical) — “back” in RTL. */
export function BackLink({ to, label = 'رجوع للقائمة', className = '' }: BackLinkProps) {
  return (
    <Link to={to} className={`${FULL} ${className}`.trim()}>
      <span dir="ltr" className="inline-flex" aria-hidden>
        <ChevronRight size={20} strokeWidth={2.5} />
      </span>
      {label}
    </Link>
  );
}

/** Full-width home control to the games hub. */
export function HomeLink({
  className = '',
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link to="/" className={`${MUTED} ${className}`.trim()} onClick={onClick}>
      <span dir="ltr" className="inline-flex" aria-hidden>
        <ChevronRight size={18} strokeWidth={2.5} />
      </span>
      <Home size={18} strokeWidth={2.25} aria-hidden />
      الألعاب
    </Link>
  );
}

/** Compact header icon: back (chevron right). */
export function BackIconLink({ to, label = 'رجوع' }: { to: string; label?: string }) {
  return (
    <Link to={to} className={ICON} aria-label={label}>
      <span dir="ltr" className="inline-flex" aria-hidden>
        <ChevronRight size={18} strokeWidth={2.5} />
      </span>
    </Link>
  );
}

/** Compact header icon: home. */
export function HomeIconLink({ label = 'الألعاب' }: { label?: string }) {
  return (
    <Link to="/" className={ICON} aria-label={label}>
      <Home size={18} strokeWidth={2.25} aria-hidden />
    </Link>
  );
}
