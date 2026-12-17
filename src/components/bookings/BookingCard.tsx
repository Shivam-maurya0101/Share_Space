import { Link } from 'react-router-dom'
import type { Booking, Resource } from '@/data/types'
import { BookingStatusBadge } from '@/components/common/StatusBadge'
import { formatDateTime } from '@/utils/format'

export function BookingCard({ booking, resource }: { booking: Booking; resource?: Resource }) {
  return (
    <article className="border-2 border-ink bg-white p-4 shadow-hard">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-ink/50">{booking.reference}</p>
          <h3 className="font-display text-xl">{resource?.name ?? booking.resourceId}</h3>
        </div>
        <BookingStatusBadge status={booking.status} />
      </div>
      <p className="mt-2 text-sm text-ink/70">
        {formatDateTime(booking.start)} — {formatDateTime(booking.end)}
      </p>
      <p className="mt-1 text-sm">{booking.purpose}</p>
      <Link
        to={`/booking/${booking.id}`}
        className="mt-4 inline-flex h-10 items-center border-2 border-ink bg-ink px-3 text-sm font-semibold text-paper"
      >
        Open booking
      </Link>
    </article>
  )
}
