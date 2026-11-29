import type { ReactNode } from 'react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  type DialogOverlayTone,
} from '@/components/ui/dialog';

export type OverlayTone = DialogOverlayTone;

interface Props {
  labelledBy: string;
  children: ReactNode;
  tone?: OverlayTone;
  /** Centre card (default) or bottom sheet on mobile */
  variant?: 'center' | 'sheet';
  onBackdropClick?: () => void;
  className?: string;
  overlayClassName?: string;
  zIndex?: number;
}

/**
 * Dialog-based scrollable overlay. Card centres when it fits and scrolls
 * when it doesn't — so win/fail buttons stay reachable on short phones.
 */
export function Overlay({
  labelledBy,
  children,
  tone = 'dark',
  variant = 'center',
  onBackdropClick,
  className = '',
  overlayClassName,
  zIndex = 50,
}: Props) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onBackdropClick?.();
      }}
    >
      <DialogContent
        showCloseButton={false}
        tone={tone}
        variant={variant}
        className={className}
        overlayClassName={overlayClassName}
        style={{ zIndex }}
        aria-labelledby={labelledBy}
        onPointerDownOutside={(e) => {
          if (!onBackdropClick) e.preventDefault();
        }}
        onInteractOutside={(e) => {
          if (!onBackdropClick) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (!onBackdropClick) e.preventDefault();
        }}
      >
        {/* Visible title lives in children (aria-labelledby); this satisfies Radix. */}
        <DialogTitle className="sr-only">نافذة</DialogTitle>
        {children}
      </DialogContent>
    </Dialog>
  );
}
