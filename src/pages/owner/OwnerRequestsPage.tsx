import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BookingStatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'
import { EmptyState } from '@/components/ui/EmptyState'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { Breadcrumbs } from '@/layouts/Breadcrumbs'
import { useMockStore } from '@/hooks/useMockStore'
import { api } from '@/services/api'
import { formatDateTime } from '@/utils/format'
import type { Booking } from '@/data/types'

export function OwnerRequestsPage() {
  const { user } = useAuth()
  const { push } = useToast()
  const store = useMockStore()
  const mine = store.resources.filter((item) => item.ownerId === user?.id)
  const requests = store.bookings.filter(
    (booking) =>
      mine.some((item) => item.id === booking.resourceId) &&
      ['pending', 'waitlisted'].includes(booking.status),
  )
  const [target, setTarget] = useState<{ booking: Booking; decision: 'approve' | 'reject' | 'waitlist' } | null>(
    null,
  )
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Booking requests' }]} />
      <h1 className="font-display text-4xl">Incoming requests</h1>
      <div className="mt-4 space-y-3">
        {requests.length === 0 ? (
          <EmptyState title="No pending requests" body="When students request your listings they appear here." />
        ) : (
          requests.map((booking) => {
            const resource = store.resources.find((item) => item.id === booking.resourceId)
            const student = store.users.find((item) => item.id === booking.userId)
            const previous = store.bookings.filter(
              (item) => item.userId === booking.userId && item.id !== booking.id,
            ).length
            return (
              <article key={booking.id} className="border-2 border-ink bg-white p-4 shadow-hard">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="font-mono text-[11px] uppercase">{booking.reference}</p>
                    <h2 className="font-display text-2xl">{resource?.name}</h2>
                    <p className="text-sm">
                      {student?.name} · {student?.department} · {student?.studentId}
                    </p>
                  </div>
                  <BookingStatusBadge status={booking.status} />
                </div>
                <p className="mt-2 text-sm">
                  {formatDateTime(booking.start)} — {formatDateTime(booking.end)}
                </p>
                <p className="text-sm">{booking.purpose}</p>
                <p className="mt-2 text-sm">
                  Eligibility: {booking.eligibilityOk ? 'Passed' : 'Training verification outstanding'} · Previous
                  bookings: {previous}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => setTarget({ booking, decision: 'approve' })}>
                    Approve
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => setTarget({ booking, decision: 'reject' })}>
                    Reject
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setTarget({ booking, decision: 'waitlist' })}>
                    Waitlist
                  </Button>
                  <Link to={`/booking/${booking.id}`} className="self-center text-sm font-semibold">
                    Details
                  </Link>
                </div>
              </article>
            )
          })
        )}
      </div>
      <Modal
        open={Boolean(target)}
        title={target ? `${target.decision} request` : ''}
        onClose={() => setTarget(null)}
      >
        <Textarea
          label="Note to the student"
          name="note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
        <Button
          className="mt-4"
          loading={loading}
          onClick={() => {
            if (!target || !user) return
            setLoading(true)
            void api
              .decideBooking(target.booking.id, target.decision, user, note || `Marked ${target.decision}.`)
              .then(() => {
                push({ tone: 'success', title: `Request ${target.decision}d` })
                setTarget(null)
                setNote('')
              })
              .finally(() => setLoading(false))
          }}
        >
          Confirm
        </Button>
      </Modal>
    </div>
  )
}
