import { Link } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Breadcrumbs } from '@/layouts/Breadcrumbs'
import { useMockStore } from '@/hooks/useMockStore'
import { formatDateTime } from '@/utils/format'

export function OwnerDashboard() {
  const { user } = useAuth()
  const store = useMockStore()
  const mine = store.resources.filter((item) => item.ownerId === user?.id)
  const bookings = store.bookings.filter((booking) => mine.some((item) => item.id === booking.resourceId))
  const pending = bookings.filter((item) => item.status === 'pending')
  const borrowed = bookings.filter((item) => item.status === 'active')
  const overdue = bookings.filter((item) => item.status === 'overdue')
  const utilisation = mine.length
    ? Math.round((borrowed.length / mine.length) * 100)
    : 0

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Owner overview' }]} />
      <h1 className="font-display text-4xl">Owner desk</h1>
      <p className="mt-1 text-ink/70">Listings you control, and the loans currently against them.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Listed resources', value: String(mine.length), to: '/owner/resources' },
          { label: 'Pending requests', value: String(pending.length), to: '/owner/requests' },
          { label: 'Currently borrowed', value: String(borrowed.length), to: '/owner/borrowings' },
          { label: 'Overdue', value: String(overdue.length), to: '/owner/returns' },
        ].map((card) => (
          <Link key={card.label} to={card.to} className="border-2 border-ink bg-white p-4 text-ink no-underline shadow-hard">
            <p className="font-mono text-[11px] uppercase tracking-widest text-ink/50">{card.label}</p>
            <p className="mt-2 font-display text-4xl">{card.value}</p>
          </Link>
        ))}
      </div>
      <div className="mt-5 border-2 border-ink bg-white p-4">
        <p className="font-mono text-xs uppercase">Utilisation snapshot</p>
        <p className="font-display text-3xl">{utilisation}% of your listings are on loan</p>
        <p className="text-sm text-ink/70">Based on active bookings versus listed resources — not a vanity chart.</p>
      </div>
      <h2 className="mt-6 font-display text-2xl">Recent owner activity</h2>
      <ol className="mt-3 border-2 border-ink bg-white">
        {bookings
          .flatMap((booking) => booking.audit.map((event) => ({ ...event, ref: booking.reference })))
          .sort((a, b) => +new Date(b.at) - +new Date(a.at))
          .slice(0, 8)
          .map((event) => (
            <li key={event.id} className="border-b border-line px-4 py-3">
              <p className="font-semibold">
                {event.action} · {event.ref}
              </p>
              <p className="font-mono text-[11px] uppercase text-ink/50">{formatDateTime(event.at)}</p>
            </li>
          ))}
      </ol>
    </div>
  )
}
