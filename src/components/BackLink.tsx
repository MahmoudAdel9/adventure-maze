import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';

interface BackLinkProps {
  to: string;
  label?: string;
  className?: string;
}

/** Full-width back control. Chevron points right (physical) — “back” in RTL. */
export function BackLink({ to, label = 'ارجع للقائمة', className = '' }: BackLinkProps) {
  return (
    <Button asChild variant="soft" className={`w-full ${className}`.trim()}>
      <Link to={to}>
        <span dir="ltr" className="inline-flex" aria-hidden>
          <ChevronRight size={20} strokeWidth={2.5} />
        </span>
        {label}
      </Link>
    </Button>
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
    <Button asChild variant="muted" className={`w-full ${className}`.trim()}>
      <Link to="/" onClick={onClick}>
        <span dir="ltr" className="inline-flex" aria-hidden>
          <ChevronRight size={18} strokeWidth={2.5} />
        </span>
        <Home size={18} strokeWidth={2.25} aria-hidden />
        الألعاب
      </Link>
    </Button>
  );
}

/** Compact header icon: back (chevron right). */
export function BackIconLink({ to, label = 'ارجع' }: { to: string; label?: string }) {
  return (
    <Button asChild variant="ghost" size="icon" aria-label={label}>
      <Link to={to}>
        <span dir="ltr" className="inline-flex" aria-hidden>
          <ChevronRight size={18} strokeWidth={2.5} />
        </span>
      </Link>
    </Button>
  );
}

/** Compact header icon: home. */
export function HomeIconLink({ label = 'الألعاب' }: { label?: string }) {
  return (
    <Button asChild variant="ghost" size="icon" aria-label={label}>
      <Link to="/">
        <Home size={18} strokeWidth={2.25} aria-hidden />
      </Link>
    </Button>
  );
}
