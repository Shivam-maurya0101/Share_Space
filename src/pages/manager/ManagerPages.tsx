import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { Breadcrumbs } from '@/layouts/Breadcrumbs'
import { useMockStore } from '@/hooks/useMockStore'
import { api } from '@/services/api'
import { formatDateTime } from '@/utils/format'

export function ManagerDashboard() {
  const store = useMockStore()
  const pendingTraining = store.bookings.filter((item) => item.status === 'pending' && !item.eligibilityOk)
  const restricted = store.bookings.filter((item) => {
    const resource = store.resources.find((entry) => entry.id === item.resourceId)
    return resource?.restricted && ['pending', 'approved'].includes(item.status)
  })
  const openIncidents = store.incidents.filter((item) => item.status !== 'resolved')
  const inspections = store.conditionReports

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Lab manager' }]} />
      <h1 className="font-display text-4xl">Laboratory control</h1>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Training verification', value: pendingTraining.length, to: '/manager/verification' },
          { label: 'Restricted access', value: restricted.length, to: '/manager/access' },
          { label: 'Open incidents', value: openIncidents.length, to: '/manager/incidents' },
          { label: 'Condition inspections', value: inspections.length, to: '/manager/inspections' },
        ].map((card) => (
          <Link key={card.label} to={card.to} className="border-2 border-ink bg-white p-4 text-ink no-underline shadow-hard">
            <p className="font-mono text-[11px] uppercase tracking-widest text-ink/50">{card.label}</p>
            <p className="mt-2 font-display text-4xl">{card.value}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function VerificationPage() {
  const { user } = useAuth()
  const { push } = useToast()
  const store = useMockStore()
  const queue = store.bookings.filter((item) => item.status === 'pending' && !item.eligibilityOk)

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Verification queue' }]} />
      <h1 className="font-display text-4xl">Training verification</h1>
      <div className="mt-4 space-y-3">
        {queue.length === 0 ? (
          <EmptyState title="Queue is clear" body="Restricted requests with missing training will appear here." />
        ) : (
          queue.map((booking) => {
            const resource = store.resources.find((item) => item.id === booking.resourceId)
            const student = store.users.find((item) => item.id === booking.userId)
            const missing = resource?.trainingRequired.filter((item) => !student?.training.includes(item)) ?? []
            return (
              <div key={booking.id} className="border-2 border-ink bg-white p-4">
                <p className="font-display text-xl">{student?.name}</p>
                <p className="text-sm">
                  {resource?.name} · missing {missing.join(', ') || 'none'}
                </p>
                {missing.map((item) => (
                  <Button
                    key={item}
                    size="sm"
                    className="mt-2 mr-2"
                    onClick={() => {
                      if (!user || !student) return
                      void api.grantTraining(student.id, item, user).then(() => {
                        push({ tone: 'success', title: 'Training recorded', body: item })
                      })
                    }}
                  >
                    Verify {item}
                  </Button>
                ))}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export function RestrictedAccessPage() {
  const store = useMockStore()
  const list = store.bookings.filter((booking) => {
    const resource = store.resources.find((item) => item.id === booking.resourceId)
    return resource?.restricted
  })
  return (
    <div>
      <Breadcrumbs items={[{ label: 'Restricted access' }]} />
      <h1 className="font-display text-4xl">Restricted laboratories</h1>
      <div className="mt-4 overflow-x-auto border-2 border-ink bg-white">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead className="bg-cream font-mono text-[11px] uppercase">
            <tr>
              <th className="px-3 py-2">Resource</th>
              <th className="px-3 py-2">Student</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Eligibility</th>
            </tr>
          </thead>
          <tbody>
            {list.map((booking) => (
              <tr key={booking.id} className="border-t border-line">
                <td className="px-3 py-2">
                  {store.resources.find((item) => item.id === booking.resourceId)?.name}
                </td>
                <td className="px-3 py-2">{store.users.find((item) => item.id === booking.userId)?.name}</td>
                <td className="px-3 py-2 capitalize">{booking.status}</td>
                <td className="px-3 py-2">{booking.eligibilityOk ? 'Cleared' : 'Blocked'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function IncidentsPage() {
  const { push } = useToast()
  const store = useMockStore()
  return (
    <div>
      <Breadcrumbs items={[{ label: 'Incidents' }]} />
      <h1 className="font-display text-4xl">Incident desk</h1>
      <div className="mt-4 space-y-3">
        {store.incidents.length === 0 ? (
          <EmptyState title="No incidents" body="Damage and safety reports land here." />
        ) : (
          store.incidents.map((incident) => (
            <article key={incident.id} className="border-2 border-ink bg-white p-4">
              <p className="font-mono text-[11px] uppercase">
                {incident.severity} · {incident.status}
              </p>
              <h2 className="font-display text-2xl">{incident.title}</h2>
              <p className="text-sm">{incident.description}</p>
              <p className="mt-1 font-mono text-[11px]">{formatDateTime(incident.createdAt)}</p>
              {incident.status !== 'resolved' ? (
                <div className="mt-3 flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => void api.updateIncident(incident.id, 'reviewing').then(() => push({ tone: 'info', title: 'Marked reviewing' }))}
                  >
                    Review
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => void api.updateIncident(incident.id, 'resolved').then(() => push({ tone: 'success', title: 'Incident resolved' }))}
                  >
                    Resolve
                  </Button>
                </div>
              ) : null}
            </article>
          ))
        )}
      </div>
    </div>
  )
}

export function InspectionsPage() {
  const store = useMockStore()
  return (
    <div>
      <Breadcrumbs items={[{ label: 'Inspection history' }]} />
      <h1 className="font-display text-4xl">Condition inspections</h1>
      <ol className="mt-4 border-2 border-ink bg-white">
        {store.conditionReports.map((report) => (
          <li key={report.id} className="border-b border-line px-4 py-3">
            <p className="font-semibold">
              {report.stage} · {report.rating}
            </p>
            <p className="text-sm">{report.notes}</p>
            <p className="font-mono text-[11px] uppercase text-ink/50">
              {report.submittedBy} · {formatDateTime(report.submittedAt)}
            </p>
          </li>
        ))}
      </ol>
    </div>
  )
}
