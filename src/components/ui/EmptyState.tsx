import type { ReactNode } from 'react'

interface Props {
  title: string
  body: string
  action?: ReactNode
}

export function EmptyState({ title, body, action }: Props) {
  return (
    <div className="border-2 border-dashed border-ink bg-white px-6 py-12 text-center">
      <h3 className="font-display text-2xl">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink/70">{body}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}
