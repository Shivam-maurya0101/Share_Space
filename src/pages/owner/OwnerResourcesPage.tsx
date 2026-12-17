import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ResourceStatusBadge } from '@/components/common/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { Breadcrumbs } from '@/layouts/Breadcrumbs'
import { useMockStore } from '@/hooks/useMockStore'
import { api } from '@/services/api'

export function OwnerResourcesPage() {
  const { user } = useAuth()
  const { push } = useToast()
  const store = useMockStore()
  const mine = store.resources.filter((item) => item.ownerId === user?.id)
  const [markId, setMarkId] = useState<string | null>(null)

  return (
    <div>
      <Breadcrumbs items={[{ label: 'My resources' }]} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl">Listings</h1>
        <Link
          to="/owner/resources/new"
          className="border-2 border-ink bg-cobalt px-3 py-2 text-sm font-semibold text-white shadow-hard"
        >
          Add resource
        </Link>
      </div>
      {mine.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="No listings yet" body="Create a resource to start receiving requests." />
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto border-2 border-ink bg-white">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b-2 border-ink bg-cream font-mono text-[11px] uppercase">
              <tr>
                <th className="px-3 py-2">Resource</th>
                <th className="px-3 py-2">Category</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {mine.map((resource) => (
                <tr key={resource.id} className="border-t border-line">
                  <td className="px-3 py-3">
                    <p className="font-semibold">{resource.name}</p>
                    <p className="text-xs text-ink/60">{resource.location}</p>
                  </td>
                  <td className="px-3 py-3 capitalize">{resource.category}</td>
                  <td className="px-3 py-3">
                    <ResourceStatusBadge status={resource.status} />
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap gap-2">
                      <Link to={`/owner/resources/${resource.id}/edit`} className="text-sm font-semibold text-cobalt">
                        Edit
                      </Link>
                      <button type="button" className="text-sm font-semibold" onClick={() => setMarkId(resource.id)}>
                        Mark unavailable
                      </button>
                      <Link to="/owner/history" className="text-sm font-semibold">
                        History
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(markId)}
        title="Mark this resource unavailable?"
        body="New bookings will be blocked until you restore availability from Edit."
        confirmLabel="Mark unavailable"
        onClose={() => setMarkId(null)}
        onConfirm={() => {
          if (!markId) return
          void api.updateResource(markId, { status: 'unavailable' }).then(() => {
            push({ tone: 'success', title: 'Listing marked unavailable' })
            setMarkId(null)
          })
        }}
      />
    </div>
  )
}
