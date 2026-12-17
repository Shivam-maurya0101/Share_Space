import { cn } from '@/utils/cn'
import type { BookingStatus, ResourceStatus } from '@/data/types'

const bookingCopy: Record<BookingStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  waitlisted: 'Waitlisted',
  active: 'Active loan',
  return_pending: 'Return pending',
  completed: 'Completed',
  cancelled: 'Cancelled',
  overdue: 'Overdue',
}

const bookingTone: Record<BookingStatus, string> = {
  pending: 'bg-warning',
  approved: 'bg-cobalt text-white',
  rejected: 'bg-danger text-white',
  waitlisted: 'bg-cream',
  active: 'bg-lime',
  return_pending: 'bg-warning',
  completed: 'bg-white',
  cancelled: 'bg-cream text-ink/60',
  overdue: 'bg-orange text-white',
}

const resourceCopy: Record<ResourceStatus, string> = {
  available: 'Available',
  in_use: 'On loan',
  unavailable: 'Unavailable',
  maintenance: 'Maintenance',
}

const resourceTone: Record<ResourceStatus, string> = {
  available: 'bg-lime',
  in_use: 'bg-cobalt text-white',
  unavailable: 'bg-cream',
  maintenance: 'bg-orange text-white',
}

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span
      className={cn(
        'inline-flex border-2 border-ink px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide',
        bookingTone[status],
      )}
    >
      {bookingCopy[status]}
    </span>
  )
}

export function ResourceStatusBadge({ status }: { status: ResourceStatus }) {
  return (
    <span
      className={cn(
        'inline-flex border-2 border-ink px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide',
        resourceTone[status],
      )}
    >
      {resourceCopy[status]}
    </span>
  )
}

export function EligibilityBadge({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={cn(
        'inline-flex border-2 border-ink px-2 py-0.5 text-[11px] font-semibold uppercase',
        ok ? 'bg-lime' : 'bg-warning',
      )}
    >
      {label}
    </span>
  )
}
