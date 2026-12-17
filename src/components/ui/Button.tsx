import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

const buttonStyles = cva(
  'inline-flex items-center justify-center gap-2 border-2 border-ink font-semibold tracking-tight transition-colors disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-cobalt text-white hover:bg-[#2146f0]',
        ink: 'bg-ink text-paper hover:bg-black',
        lime: 'bg-lime text-ink hover:bg-[#c8f02a]',
        ghost: 'bg-white text-ink hover:bg-cream',
        danger: 'bg-danger text-white hover:bg-[#c93a40]',
      },
      size: {
        sm: 'h-9 px-3 text-sm',
        md: 'h-11 px-4 text-sm',
        lg: 'h-12 px-5 text-base',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

type Props = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonStyles> & {
    loading?: boolean
  }

export function Button({
  className,
  variant,
  size,
  loading,
  children,
  disabled,
  type = 'button',
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={cn(
        buttonStyles({ variant, size }),
        'shadow-hard hover:translate-x-px hover:translate-y-px hover:shadow-[2px_2px_0_#171717] active:translate-x-0.5 active:translate-y-0.5',
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  )
}
