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
      <span className="text-sm font-medium text-ink">{label}</span>
      <span className="relative block">
        <input
          id={inputId}
          className={cn(
            'h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink outline-none transition-colors placeholder:text-ink/40 focus:border-cobalt',
            error && 'border-danger focus:border-danger',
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
