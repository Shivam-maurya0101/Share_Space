import { Link } from 'react-router-dom'
import { BookingStatusBadge } from '@/components/common/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { useAuth } from '@/context/AuthContext'
import { Breadcrumbs } from '@/layouts/Breadcrumbs'
import { useMockStore } from '@/hooks/useMockStore'
import { formatDateTime } from '@/utils/format'

export function OwnerBorrowingsPage() {
  const { user } = useAuth()
  const store = useMockStore()
  const mine = store.resources.filter((item) => item.ownerId === user?.id)
  const list = store.bookings.filter(
    (booking) => mine.some((item) => item.id === booking.resourceId) && booking.status === 'active',
  )

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Active borrowings' }]} />
      <h1 className="font-display text-4xl">Out on loan</h1>
      <div className="mt-4 space-y-3">
        {list.length === 0 ? (
          <EmptyState title="Nothing currently borrowed" body="Active loans appear after QR check-in." />
        ) : (
          list.map((booking) => {
            const resource = store.resources.find((item) => item.id === booking.resourceId)
            const student = store.users.find((item) => item.id === booking.userId)
            return (
              <div key={booking.id} className="flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-white p-4">
                <div>
                  <p className="font-display text-xl">{resource?.name}</p>
                  <p className="text-sm">
                    {student?.name} · due {formatDateTime(booking.returnDeadline)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <BookingStatusBadge status={booking.status} />
                  <Link to={`/booking/${booking.id}`} className="text-sm font-semibold text-cobalt">
                    Open
                  </Link>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
