import type { ReactNode } from 'react'
import { X } from 'lucide-react'

interface Props {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

export function Drawer({ open, title, onClose, children }: Props) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button type="button" className="absolute inset-0 bg-ink/50" aria-label="Close menu" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        className="absolute inset-y-0 left-0 flex w-[min(100%,20rem)] flex-col border-r-2 border-ink bg-paper"
      >
        <div className="flex items-center justify-between border-b-2 border-ink px-4 py-3">
          <h2 id="drawer-title" className="font-display text-lg">
            {title}
          </h2>
          <button type="button" onClick={onClose} className="border-2 border-ink bg-white p-1" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-3">{children}</div>
      </div>
    </div>
  )
}
