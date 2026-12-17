import type { TextareaHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

interface Props extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
}

export function Textarea({ label, error, id, className, ...props }: Props) {
  const inputId = id ?? props.name
  return (
    <label className="block space-y-1.5" htmlFor={inputId}>
      <span className="text-sm font-semibold">{label}</span>
      <textarea
        id={inputId}
        className={cn(
          'min-h-28 w-full border-2 border-ink bg-white px-3 py-2 text-sm outline-none',
          error && 'border-danger',
          className,
        )}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error ? (
        <span role="alert" className="block text-xs font-medium text-danger">
          {error}
        </span>
      ) : null}
    </label>
  )
}
