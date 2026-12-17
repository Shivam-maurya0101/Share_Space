import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/ui/EmptyState'
import { useAuth } from '@/context/AuthContext'
import { Breadcrumbs } from '@/layouts/Breadcrumbs'
import { useMockStore } from '@/hooks/useMockStore'

export function WaitingListPage() {
  const { user } = useAuth()
  const store = useMockStore()
  const entries = store.waitlist.filter((item) => item.userId === user?.id)

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Waiting list' }]} />
      <h1 className="font-display text-4xl">Waiting list</h1>
      <p className="mt-2 text-sm text-ink/70">You are notified when an owner releases a slot or a loan returns early.</p>
      <div className="mt-4 space-y-3">
        {entries.length === 0 ? (
          <EmptyState title="You are not waiting on anything" body="Join a waitlist from a resource page when the slot you need is taken." />
        ) : (
          entries.map((entry) => {
            const resource = store.resources.find((item) => item.id === entry.resourceId)
            return (
              <div key={entry.id} className="flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-white p-4">
                <div>
                  <p className="font-display text-xl">{resource?.name}</p>
                  <p className="font-mono text-xs uppercase">Position {entry.position}</p>
                </div>
                <Link to={`/resources/${entry.resourceId}`} className="border-2 border-ink bg-cobalt px-3 py-2 text-sm font-semibold text-white">
                  Open listing
                </Link>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
