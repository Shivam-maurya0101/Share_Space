import { Button } from '@/components/ui/Button'

interface Props {
  title?: string
  body: string
  onRetry?: () => void
}

export function ErrorState({ title = 'Something failed', body, onRetry }: Props) {
  return (
    <div className="rounded-lg border border-danger/40 bg-surface p-6 shadow-hard">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-danger">Error</p>
      <h3 className="mt-2 font-display text-xl font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-ink/70">{body}</p>
      {onRetry ? (
        <Button className="mt-4" variant="ink" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  )
}
