import type { InputHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
  trailing?: ReactNode
}

export function Input({ label, error, hint, trailing, id, className, ...props }: Props) {
  const inputId = id ?? props.name
  return (
    <label className="block space-y-1.5" htmlFor={inputId}>
      <span className="text-sm font-semibold">{label}</span>
      <span className="relative block">
        <input
          id={inputId}
          className={cn(
            'h-11 w-full border-2 border-ink bg-white px-3 text-sm outline-none placeholder:text-ink/40',
            error && 'border-danger',
            trailing && 'pr-10',
            className,
          )}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          {...props}
        />
        {trailing ? (
          <span className="absolute inset-y-0 right-3 flex items-center text-ink/60">{trailing}</span>
        ) : null}
      </span>
      {hint && !error ? (
        <span id={`${inputId}-hint`} className="block text-xs text-ink/60">
          {hint}
        </span>
      ) : null}
      {error ? (
        <span id={`${inputId}-error`} role="alert" className="block text-xs font-medium text-danger">
          {error}
        </span>
      ) : null}
    </label>
  )
}
