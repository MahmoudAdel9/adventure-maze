import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { Slot } from 'radix-ui'

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl border border-transparent font-display font-bold whitespace-nowrap transition outline-none select-none focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent/45 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default:
          'bg-linear-to-b from-accent-hot to-accent px-[18px] text-white shadow-[0_4px_0_var(--color-accent-deep)] [text-shadow:0_1px_0_rgb(120_40_0/0.2)] hover:brightness-105 hover:-translate-y-px active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-accent-deep)]',
        success:
          'bg-linear-to-b from-leaf-soft to-leaf px-[18px] text-white shadow-[0_5px_0_var(--color-leaf-deep)] [text-shadow:0_1px_0_rgb(0_50_20/0.2)] hover:brightness-105 hover:-translate-y-px active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-leaf-deep)]',
        soft: 'border-[rgb(120_150_120/0.25)] bg-white/72 px-[18px] text-ink shadow-[0_3px_0_rgb(80_110_80/0.12)] hover:brightness-105 active:translate-y-[3px]',
        muted:
          'border-[rgb(120_150_120/0.25)] bg-white/55 px-[18px] text-ink-soft shadow-[0_3px_0_rgb(80_110_80/0.12)] hover:brightness-105 active:translate-y-[3px]',
        outline:
          'border-border bg-background/80 text-foreground hover:bg-muted',
        secondary:
          'bg-secondary text-secondary-foreground shadow-[0_4px_0_var(--color-leaf-deep)] hover:brightness-105 active:translate-y-[3px]',
        ghost: 'rounded-xl text-ink-soft hover:bg-white/50 hover:text-ink',
        destructive:
          'bg-linear-to-b from-coral to-coral-deep px-[18px] text-white shadow-[0_4px_0_rgb(140_40_40)] hover:brightness-105 active:translate-y-[3px]',
        link: 'rounded-none text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'min-h-12 py-[15px] text-[1.12rem]',
        sm: 'min-h-10 rounded-xl px-3.5 py-2.5 text-[0.95rem] [&_svg:not([class*="size-"])]:size-4',
        lg: 'min-h-14 px-5 py-4 text-[1.2rem]',
        icon: 'size-11 rounded-xl border border-sand-edge/45 bg-white/70 text-ink-soft shadow-none hover:brightness-105 active:translate-y-[2px]',
        'icon-sm':
          'size-9 rounded-xl border border-sand-edge/45 bg-white/70 text-ink-soft shadow-none [&_svg:not([class*="size-"])]:size-4',
        'icon-lg': 'size-12 rounded-xl',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : 'button'

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
