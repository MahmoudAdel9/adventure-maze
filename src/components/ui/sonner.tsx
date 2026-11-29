import { Toaster as Sonner, type ToasterProps } from 'sonner'
import {
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
  Trophy,
} from 'lucide-react'

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      position="top-center"
      offset="max(1rem, env(safe-area-inset-top, 0px))"
      dir="rtl"
      icons={{
        success: <Trophy className="size-4 text-amber-700" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      toastOptions={{
        classNames: {
          toast:
            'rounded-2xl border border-amber-300/70 bg-amber-50/95 text-amber-900 shadow-[0_8px_24px_rgb(0_0_0/0.18)] backdrop-blur-sm font-ui',
          title: 'font-display font-bold text-amber-900',
          description: 'font-semibold text-amber-800',
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
