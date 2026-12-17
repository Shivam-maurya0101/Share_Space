import { Link } from 'react-router-dom'
import { BookingCard } from '@/components/bookings/BookingCard'
import { ResourceCard } from '@/components/resources/ResourceCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { useAuth } from '@/context/AuthContext'
import { Breadcrumbs } from '@/layouts/Breadcrumbs'
import { useMockStore } from '@/hooks/useMockStore'
import { formatDateTime } from '@/utils/format'

export function StudentDashboard() {
  const { user } = useAuth()
  const store = useMockStore()
  if (!user) return null

  const mine = store.bookings.filter((item) => item.userId === user.id)
  const active = mine.filter((item) => item.status === 'active' || item.status === 'overdue')
  const pending = mine.filter((item) => item.status === 'pending' || item.status === 'waitlisted')
  const upcoming = mine.filter((item) => item.status === 'approved' || item.status === 'active')
  const viewed = store.resources.filter((item) => item.recentlyViewedBy.includes(user.id))
  const recommended = store.resources.filter(
    (item) => item.department === user.department || item.category === 'equipment',
  ).slice(0, 3)

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Overview' }]} />
      <section className="border-2 border-ink bg-white p-5 shadow-hard">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-cobalt">{user.department}</p>
        <h1 className="mt-1 font-display text-4xl">Hello, {user.name.split(' ')[0]}.</h1>
        <p className="mt-2 max-w-2xl text-ink/70">
          {active[0]
            ? `You have ${store.resources.find((item) => item.id === active[0].resourceId)?.name} out. Return by ${formatDateTime(active[0].returnDeadline)}.`
            : 'Nothing is currently on loan. Find a resource, request a slot, wait for the owner, then collect with QR.'}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/explore" className="border-2 border-ink bg-cobalt px-3 py-2 text-sm font-semibold text-white">
            Explore resources
          </Link>
          <Link to="/checkin" className="border-2 border-ink bg-white px-3 py-2 text-sm font-semibold">
            Open QR handover
          </Link>
        </div>
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 font-display text-2xl">Active bookings</h2>
          {active.length ? (
            active.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                resource={store.resources.find((item) => item.id === booking.resourceId)}
              />
            ))
          ) : (
            <EmptyState title="No active loans" body="Approved bookings become active after QR check-in." />
          )}
        </section>
        <section>
          <h2 className="mb-3 font-display text-2xl">Pending requests</h2>
          {pending.length ? (
            <div className="space-y-3">
              {pending.map((booking) => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  resource={store.resources.find((item) => item.id === booking.resourceId)}
                />
              ))}
            </div>
          ) : (
            <EmptyState title="No pending requests" body="When you submit a booking it will wait here for the owner." />
          )}
        </section>
      </div>

      <section className="mt-6">
        <h2 className="mb-3 font-display text-2xl">Upcoming returns</h2>
        <div className="overflow-x-auto border-2 border-ink bg-white">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead className="border-b-2 border-ink bg-cream font-mono text-[11px] uppercase">
              <tr>
                <th className="px-3 py-2">Resource</th>
                <th className="px-3 py-2">Due</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {upcoming.length === 0 ? (
                <tr>
                  <td className="px-3 py-6 text-ink/60" colSpan={3}>
                    No returns on the horizon.
                  </td>
                </tr>
              ) : (
                upcoming.map((booking) => (
                  <tr key={booking.id} className="border-t border-line">
                    <td className="px-3 py-2">
                      {store.resources.find((item) => item.id === booking.resourceId)?.name}
                    </td>
                    <td className="px-3 py-2 font-mono text-xs">{formatDateTime(booking.returnDeadline)}</td>
                    <td className="px-3 py-2 capitalize">{booking.status.replace('_', ' ')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 font-display text-2xl">Recently viewed</h2>
        {viewed.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {viewed.map((resource) => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        ) : (
          <EmptyState title="Nothing viewed yet" body="Open a resource from Explore to pin it here." />
        )}
      </section>

      <section className="mt-6">
        <h2 className="mb-3 font-display text-2xl">Recommended</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {recommended.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} />
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 font-display text-2xl">Recent activity</h2>
        <ol className="border-2 border-ink bg-white">
          {mine
            .flatMap((booking) => booking.audit.map((event) => ({ ...event, ref: booking.reference })))
            .sort((a, b) => +new Date(b.at) - +new Date(a.at))
            .slice(0, 6)
            .map((event) => (
              <li key={event.id} className="border-b border-line px-4 py-3 last:border-0">
                <p className="font-semibold">
                  {event.action} · {event.ref}
                </p>
                <p className="text-sm text-ink/70">{event.note}</p>
              </li>
            ))}
        </ol>
      </section>
    </div>
  )
}
