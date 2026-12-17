import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/utils/cn'

export function Card({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div
      className={cn(
        'rounded-lg border border-line bg-surface p-5 shadow-hard transition-shadow',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function MetricCard({
  label,
  value,
  hint,
  accent,
}: {
  label: string
  value: string | number
  hint?: string
  accent?: 'cobalt' | 'lime' | 'orange' | 'danger'
}) {
  const accentBar =
    accent === 'lime'
      ? 'bg-lime'
      : accent === 'orange'
        ? 'bg-orange'
        : accent === 'danger'
          ? 'bg-danger'
          : 'bg-cobalt'

  return (
    <Card className="relative overflow-hidden">
      <div className={cn('absolute inset-x-0 top-0 h-1', accentBar)} />
      <p className="font-mono text-[11px] uppercase tracking-widest text-ink/55">{label}</p>
      <p className="mt-2 font-display text-3xl font-semibold tracking-tight">{value}</p>
      {hint ? <p className="mt-1 text-xs text-ink/60">{hint}</p> : null}
    </Card>
  )
}
