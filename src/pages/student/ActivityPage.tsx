import { useAuth } from '@/context/AuthContext'
import { Breadcrumbs } from '@/layouts/Breadcrumbs'
import { useMockStore } from '@/hooks/useMockStore'
import { formatDateTime } from '@/utils/format'
import { EmptyState } from '@/components/ui/EmptyState'

export function ActivityPage() {
  const { user } = useAuth()
  const store = useMockStore()
  const events = store.bookings
    .filter((item) => item.userId === user?.id)
    .flatMap((booking) =>
      booking.audit.map((event) => ({
        ...event,
        reference: booking.reference,
        bookingId: booking.id,
      })),
    )
    .sort((a, b) => +new Date(b.at) - +new Date(a.at))

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Activity' }]} />
      <h1 className="font-display text-4xl">Activity history</h1>
      {events.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="No activity yet" body="Requests, approvals, scans and reports will appear here." />
        </div>
      ) : (
        <ol className="mt-4 border-2 border-ink bg-white">
          {events.map((event) => (
            <li key={event.id} className="border-b-2 border-ink px-4 py-3 last:border-0">
              <p className="font-mono text-[11px] uppercase text-ink/50">
                {event.reference} · {formatDateTime(event.at)}
              </p>
              <p className="font-semibold">{event.action}</p>
              <p className="text-sm text-ink/70">{event.note}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
