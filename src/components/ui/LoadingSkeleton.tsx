import { cn } from '@/utils/cn'

export function LoadingSkeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded bg-cream', className)} />
}

export function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-hard">
      <LoadingSkeleton className="h-44 w-full rounded-none" />
      <div className="space-y-2 p-4">
        <LoadingSkeleton className="h-5 w-2/3" />
        <LoadingSkeleton className="h-4 w-1/2" />
        <LoadingSkeleton className="h-4 w-1/3" />
      </div>
    </div>
  )
}

export function PageSkeleton() {
  return (
    <div className="space-y-4">
      <LoadingSkeleton className="h-10 w-64" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  )
}
