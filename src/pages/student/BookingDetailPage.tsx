import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { BookingTimeline } from '@/components/bookings/BookingTimeline'
import { BookingStatusBadge } from '@/components/common/StatusBadge'
import { QRDisplay } from '@/components/accountability/QRDisplay'
import { ConditionReportForm } from '@/components/accountability/ConditionReportForm'
import { IncidentReportForm } from '@/components/accountability/IncidentReportForm'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorState } from '@/components/ui/ErrorState'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { Breadcrumbs } from '@/layouts/Breadcrumbs'
import { useMockStore } from '@/hooks/useMockStore'
import { api, ApiError } from '@/services/api'
import { formatDateTime } from '@/utils/format'

export function BookingDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { push } = useToast()
  const store = useMockStore()
  const [cancelOpen, setCancelOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const booking = store.bookings.find((item) => item.id === id)
  const resource = store.resources.find((item) => item.id === booking?.resourceId)
  const reports = store.conditionReports.filter((item) => item.bookingId === booking?.id)
  const incidents = store.incidents.filter((item) => item.bookingId === booking?.id)

  if (!booking || !resource) {
    return <ErrorState title="Booking not found" body="The reference does not exist in this mock session." />
  }

  const canCancel = ['pending', 'approved', 'waitlisted'].includes(booking.status)
  const hasBefore = reports.some((item) => item.stage === 'before')
  const hasAfter = reports.some((item) => item.stage === 'after')
  const reportStage = booking.checkInAt ? 'after' : 'before'
  const canFileReport =
    Boolean(user) &&
    ((reportStage === 'before' && !hasBefore && ['approved', 'active'].includes(booking.status)) ||
      (reportStage === 'after' &&
        !hasAfter &&
        ['active', 'overdue', 'return_pending'].includes(booking.status)))

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Bookings', to: '/my-bookings' }, { label: booking.reference }]} />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p data-testid="booking-reference" className="font-mono text-xs uppercase tracking-widest">
            {booking.reference}
          </p>
          <h1 className="font-display text-4xl">{resource.name}</h1>
        </div>
        <BookingStatusBadge status={booking.status} />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="border-2 border-ink bg-white p-4">
          <h2 className="font-display text-2xl">Booking</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-ink/50">Window</dt>
              <dd>
                {formatDateTime(booking.start)} — {formatDateTime(booking.end)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink/50">Collect by</dt>
              <dd>{formatDateTime(booking.collectionDeadline)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink/50">Return by</dt>
              <dd>{formatDateTime(booking.returnDeadline)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink/50">Purpose</dt>
              <dd className="text-right">{booking.purpose}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink/50">Eligibility</dt>
              <dd>{booking.eligibilityOk ? 'Passed' : 'Needs verification'}</dd>
            </div>
            {booking.approvalNote ? (
              <div>
                <dt className="text-ink/50">Approval note</dt>
                <dd>{booking.approvalNote}</dd>
              </div>
            ) : null}
          </dl>
          {canCancel && user ? (
            <Button variant="danger" className="mt-4" onClick={() => setCancelOpen(true)}>
              Cancel booking
            </Button>
          ) : null}
        </div>
        <div className="border-2 border-ink bg-white p-4">
          <h2 className="font-display text-2xl">Handover QR</h2>
          <p className="mt-1 text-sm text-ink/70">Present this at collection and return. The desk scans the same reference.</p>
          <div className="mt-3">
            <QRDisplay value={booking.qrCode} />
          </div>
          {booking.checkInAt ? (
            <p className="mt-3 text-sm">Checked in {formatDateTime(booking.checkInAt)}</p>
          ) : null}
          {booking.checkOutAt ? (
            <p className="text-sm">Returned {formatDateTime(booking.checkOutAt)}</p>
          ) : null}
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="border-2 border-ink bg-white p-4">
          <h2 className="mb-3 font-display text-2xl">Lifecycle</h2>
          <BookingTimeline booking={booking} />
        </section>
        <section className="space-y-3">
          <h2 className="font-display text-2xl">Condition reports</h2>
          {reports.length ? (
            reports.map((report) => (
              <div key={report.id} className="border-2 border-ink bg-white p-3 text-sm">
                <p className="font-semibold">
                  {report.stage === 'before' ? 'Before use' : 'Final'} · {report.rating}
                </p>
                <p>{report.notes}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-ink/60">No photographs filed yet.</p>
          )}
          {canFileReport && user ? (
            <ConditionReportForm
              stage={reportStage}
              onSubmit={async (input) => {
                await api.addConditionReport({
                  ...input,
                  bookingId: booking.id,
                  stage: reportStage,
                  submittedBy: user.name,
                })
                push({ tone: 'success', title: 'Condition report saved' })
              }}
            />
          ) : null}
        </section>
      </div>

      <section className="mt-4 border-2 border-ink bg-white p-4">
        <h2 className="font-display text-2xl">Incidents</h2>
        {incidents.length ? (
          incidents.map((item) => (
            <div key={item.id} className="mt-2 border-2 border-ink p-3">
              <p className="font-semibold">{item.title}</p>
              <p className="text-sm">{item.description}</p>
              <p className="font-mono text-[11px] uppercase">
                {item.severity} · {item.status}
              </p>
            </div>
          ))
        ) : (
          <p className="mt-2 text-sm text-ink/60">No incidents on this booking.</p>
        )}
        {user ? (
          <div className="mt-4 max-w-lg">
            <IncidentReportForm
              onSubmit={async (input) => {
                await api.addIncident({
                  ...input,
                  bookingId: booking.id,
                  resourceId: resource.id,
                  reportedBy: user.id,
                })
                push({ tone: 'success', title: 'Incident filed', body: 'Lab managers have been notified.' })
              }}
            />
          </div>
        ) : null}
      </section>

      <ConfirmDialog
        open={cancelOpen}
        title="Cancel this booking?"
        body="The slot will be released. This cannot be undone from the student console."
        confirmLabel="Cancel booking"
        danger
        loading={loading}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => {
          if (!user) return
          setLoading(true)
          void api
            .cancelBooking(booking.id, user)
            .then(() => {
              push({ tone: 'success', title: 'Booking cancelled' })
              setCancelOpen(false)
            })
            .catch((err) =>
              push({
                tone: 'error',
                title: 'Could not cancel',
                body: err instanceof ApiError ? err.message : 'Try again.',
              }),
            )
            .finally(() => setLoading(false))
        }}
      />
    </div>
  )
}
