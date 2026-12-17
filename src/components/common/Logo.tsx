import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'

export function Logo({ compact = false, to = '/' }: { compact?: boolean; to?: string }) {
  return (
    <Link to={to} className="flex items-center gap-2 no-underline text-ink">
      <span className="grid h-9 w-9 place-items-center border-2 border-ink bg-cobalt text-white shadow-hard">
        <span className="font-display text-sm font-bold">SS</span>
      </span>
      <span className={cn('font-display text-lg font-bold tracking-tight', compact && 'hidden sm:inline')}>
        SHARESPACE
      </span>
    </Link>
  )
}
