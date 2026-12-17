import { useAuth } from '@/context/AuthContext'
import { Breadcrumbs } from '@/layouts/Breadcrumbs'
import { useMockStore } from '@/hooks/useMockStore'
import { formatDateTime } from '@/utils/format'
import { EmptyState } from '@/components/ui/EmptyState'

export function OwnerHistoryPage() {
  const { user } = useAuth()
  const store = useMockStore()
  const mine = store.resources.filter((item) => item.ownerId === user?.id)
  const events = store.bookings
    .filter((booking) => mine.some((item) => item.id === booking.resourceId))
    .flatMap((booking) =>
      booking.audit.map((event) => ({
        ...event,
        resource: mine.find((item) => item.id === booking.resourceId)?.name,
        reference: booking.reference,
      })),
    )
    .sort((a, b) => +new Date(b.at) - +new Date(a.at))

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Resource history' }]} />
      <h1 className="font-display text-4xl">History</h1>
      {events.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="No history" body="Approvals, handovers and incidents will collect here." />
        </div>
      ) : (
        <ol className="mt-4 border-2 border-ink bg-white">
          {events.map((event) => (
            <li key={event.id} className="border-b border-line px-4 py-3">
              <p className="font-mono text-[11px] uppercase text-ink/50">
                {event.resource} · {event.reference} · {formatDateTime(event.at)}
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
