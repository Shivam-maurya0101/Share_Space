import type { SelectHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  error?: string
  options: { value: string; label: string }[]
  placeholder?: string
}

export function Select({
  label,
  error,
  options,
  placeholder,
  id,
  className,
  ...props
}: Props) {
  const inputId = id ?? props.name
  return (
    <label className="block space-y-1.5" htmlFor={inputId}>
      <span className="text-sm font-semibold">{label}</span>
      <select
        id={inputId}
        className={cn(
          'h-11 w-full border-2 border-ink bg-white px-3 text-sm outline-none',
          error && 'border-danger',
          className,
        )}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? (
        <span role="alert" className="block text-xs font-medium text-danger">
          {error}
        </span>
      ) : null}
    </label>
  )
}
