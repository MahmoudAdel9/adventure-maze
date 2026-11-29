import * as React from 'react'
import { cn } from 'cn'
import { Dialog as DialogPrimitive } from 'radix-ui'

import { Button } from '@/components/ui/button'
import { XIcon } from 'lucide-react'

const OVERLAY_TONES = {
  maze: 'bg-[rgb(22_48_32/0.52)]',
  unblock: 'bg-[rgb(22_48_32/0.52)]',
  patterns: 'bg-[rgb(22_40_60/0.52)]',
  detective: 'bg-[rgb(40_30_60/0.52)]',
  watersort: 'bg-[rgb(15_80_90/0.52)]',
  boxpusher: 'bg-[rgb(50_30_80/0.52)]',
  dark: 'bg-black/45',
  soft: 'bg-black/40',
} as const

export type DialogOverlayTone = keyof typeof OVERLAY_TONES

function Dialog({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  tone = 'dark',
  style,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay> & {
  tone?: DialogOverlayTone
}) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        'fixed inset-0 isolate z-50 backdrop-blur-xl data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0',
        OVERLAY_TONES[tone],
        className,
      )}
      style={style}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  tone = 'dark',
  variant = 'center',
  overlayClassName,
  style,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean
  tone?: DialogOverlayTone
  variant?: 'center' | 'sheet'
  overlayClassName?: string
}) {
  const align =
    variant === 'sheet'
      ? 'items-end justify-center sm:items-center'
      : 'items-center justify-center'

  // Keep overlay under content when a custom z-index is passed.
  const overlayStyle =
    style && typeof style === 'object' && 'zIndex' in style && style.zIndex != null
      ? { zIndex: Number(style.zIndex) }
      : undefined
  const contentStyle =
    style && typeof style === 'object' && 'zIndex' in style && style.zIndex != null
      ? { ...style, zIndex: Number(style.zIndex) + 1 }
      : style

  return (
    <DialogPortal>
      <DialogOverlay tone={tone} className={overlayClassName} style={overlayStyle} />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          'fixed inset-0 z-50 overflow-y-auto overscroll-contain outline-none',
          'pt-[max(0.75rem,env(safe-area-inset-top,0px))] pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]',
          className,
        )}
        style={contentStyle}
        {...props}
      >
        <div
          className={cn(
            'relative flex min-h-full w-full p-3 sm:p-4',
            align,
            '[@media(max-height:520px)]:[&_.overlay-card]:px-4 [@media(max-height:520px)]:[&_.overlay-card]:pb-4 [@media(max-height:520px)]:[&_.overlay-card]:pt-5 [@media(max-height:520px)]:[&_.overlay-card_button]:py-3',
          )}
        >
          <div className="relative flex w-full max-w-[420px] justify-center">
            {children}
          </div>
        </div>
        {showCloseButton && (
          <DialogPrimitive.Close data-slot="dialog-close" asChild>
            <Button
              variant="ghost"
              className="absolute top-[max(0.75rem,env(safe-area-inset-top,0px))] end-3"
              size="icon-sm"
            >
              <XIcon />
              <span className="sr-only">إغلاق</span>
            </Button>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-header"
      className={cn('flex flex-col gap-2', className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<'div'> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn('flex flex-col gap-3', className)}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close asChild>
          <Button variant="soft">إغلاق</Button>
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        'font-display text-xl leading-none font-extrabold text-ink',
        className,
      )}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn('text-sm font-semibold text-ink-soft', className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
