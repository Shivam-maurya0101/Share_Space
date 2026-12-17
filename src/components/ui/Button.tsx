import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

const buttonStyles = cva(
  'inline-flex items-center justify-center gap-2 rounded-md border font-semibold tracking-tight transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'border-cobalt bg-cobalt text-white hover:bg-[#2343e5] shadow-hard',
        ink: 'border-ink bg-ink text-paper hover:opacity-90 shadow-hard',
        lime: 'border-ink bg-lime text-[#171717] hover:bg-[#c8f02a] shadow-hard',
        ghost: 'border-line bg-surface text-ink hover:bg-cream',
        danger: 'border-danger bg-danger text-white hover:bg-[#c93a40] shadow-hard',
      },
      size: {
        sm: 'h-9 px-3 text-sm',
        md: 'h-10 px-4 text-sm',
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
        'active:scale-[0.99]',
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
