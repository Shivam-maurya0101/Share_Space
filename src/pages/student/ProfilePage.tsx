import { Button } from '@/components/ui/Button'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { Breadcrumbs } from '@/layouts/Breadcrumbs'
import { roleLabel } from '@/layouts/nav'
import { resetStore } from '@/services/mockStore'

export function ProfilePage() {
  const { user } = useAuth()
  const { push } = useToast()
  if (!user) return null
  return (
    <div>
      <Breadcrumbs items={[{ label: 'Profile' }]} />
      <h1 className="font-display text-4xl">{user.name}</h1>
      <dl className="mt-4 max-w-lg divide-y-2 divide-ink border-2 border-ink bg-white">
        {[
          ['Email', user.email],
          ['Student ID', user.studentId ?? '—'],
          ['Department', user.department],
          ['Role', roleLabel[user.role]],
          ['Verification', user.verified ? 'Verified campus account' : 'Pending verification'],
          ['Training on file', user.training.join(', ') || 'None recorded'],
        ].map(([label, value]) => (
          <div key={label} className="grid grid-cols-2 px-4 py-3 text-sm">
            <dt className="font-mono text-xs uppercase tracking-widest text-ink/50">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 max-w-lg border-2 border-ink bg-cream p-4">
        <p className="font-display text-xl">Demo dataset</p>
        <p className="mt-1 text-sm text-ink/70">
          Restores the seeded Riverside College catalogue, bookings and incidents in this browser. It does not call a
          server.
        </p>
        <Button
          className="mt-3"
          variant="ink"
          onClick={() => {
            resetStore()
            push({ tone: 'success', title: 'Demo data restored' })
          }}
        >
          Restore demo data
        </Button>
      </div>
    </div>
  )
}
