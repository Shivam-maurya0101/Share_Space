import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { Breadcrumbs } from '@/layouts/Breadcrumbs'
import { useMockStore } from '@/hooks/useMockStore'
import { api } from '@/services/api'
import { formatDateTime } from '@/utils/format'

export function OwnerReturnsPage() {
  const { user } = useAuth()
  const { push } = useToast()
  const store = useMockStore()
  const mine = store.resources.filter((item) => item.ownerId === user?.id)
  const list = store.bookings.filter(
    (booking) =>
      mine.some((item) => item.id === booking.resourceId) &&
      ['active', 'overdue', 'return_pending'].includes(booking.status),
  )

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Returns' }]} />
      <h1 className="font-display text-4xl">Returns desk</h1>
      <p className="mt-1 text-sm text-ink/70">Confirm a return after inspecting condition, or send the borrower to QR handover.</p>
      <div className="mt-4 space-y-3">
        {list.length === 0 ? (
          <EmptyState title="No returns waiting" body="Overdue and active loans will show here." />
        ) : (
          list.map((booking) => {
            const resource = store.resources.find((item) => item.id === booking.resourceId)
            return (
              <div key={booking.id} className="border-2 border-ink bg-white p-4">
                <p className="font-display text-xl">{resource?.name}</p>
                <p className="text-sm">
                  {booking.reference} · {booking.status} · due {formatDateTime(booking.returnDeadline)}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    disabled={!user || !['active', 'overdue', 'return_pending'].includes(booking.status)}
                    onClick={() => {
                      if (!user) return
                      void api.checkOut(booking.reference, user).then(() => {
                        push({ tone: 'success', title: 'Return confirmed' })
                      })
                    }}
                  >
                    Confirm return
                  </Button>
                  <Link to={`/booking/${booking.id}`} className="self-center text-sm font-semibold">
                    Condition & incidents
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
