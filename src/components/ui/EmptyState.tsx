import type { ReactNode } from 'react'

interface Props {
  title: string
  body: string
  action?: ReactNode
}

export function EmptyState({ title, body, action }: Props) {
  return (
    <div className="rounded-lg border border-dashed border-line bg-surface px-6 py-12 text-center">
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink/65">{body}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}
