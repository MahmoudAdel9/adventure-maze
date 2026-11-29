import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

const TONES = {
  maze: 'bg-[rgb(22_48_32/0.52)]',
  unblock: 'bg-[rgb(22_48_32/0.52)]',
  patterns: 'bg-[rgb(22_40_60/0.52)]',
  detective: 'bg-[rgb(40_30_60/0.52)]',
  dark: 'bg-black/45',
  soft: 'bg-black/40',
} as const;

export type OverlayTone = keyof typeof TONES;

interface Props {
  labelledBy: string;
  children: ReactNode;
  tone?: OverlayTone;
  /** Centre card (default) or bottom sheet on mobile */
  variant?: 'center' | 'sheet';
  onBackdropClick?: () => void;
  className?: string;
  zIndex?: number;
}

/**
 * Portal-based scrollable overlay. Card centres when it fits and scrolls
 * when it doesn't — so win/fail buttons stay reachable on short phones.
 */
export function Overlay({
  labelledBy,
  children,
  tone = 'dark',
  variant = 'center',
  onBackdropClick,
  className = '',
  zIndex = 50,
}: Props) {
  const align =
    variant === 'sheet'
      ? 'items-end justify-center sm:items-center'
      : 'items-center justify-center';

  return createPortal(
    <div
      className={`fixed inset-0 overflow-y-auto overscroll-contain animate-[fadeOverlay_0.25s_ease] backdrop-blur-[5px] ${TONES[tone]} ${className}`}
      style={{ zIndex }}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      onClick={onBackdropClick}
    >
      <div
        className={`relative flex min-h-full w-full ${align} p-3 pt-[max(0.75rem,env(safe-area-inset-top,0px))] pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] sm:p-4 [@media(max-height:520px)]:[&_.overlay-card]:px-4 [@media(max-height:520px)]:[&_.overlay-card]:pb-4 [@media(max-height:520px)]:[&_.overlay-card]:pt-5 [@media(max-height:520px)]:[&_.overlay-card_button]:py-3`}
        onClick={onBackdropClick}
      >
        <div className="relative flex w-full max-w-[420px] justify-center" onClick={(e) => e.stopPropagation()}>
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
