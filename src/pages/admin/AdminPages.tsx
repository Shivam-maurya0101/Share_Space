import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { Breadcrumbs } from '@/layouts/Breadcrumbs'
import { useMockStore } from '@/hooks/useMockStore'
import { api } from '@/services/api'
import { formatDateTime } from '@/utils/format'
import type { Role } from '@/data/types'
import { useToast } from '@/context/ToastContext'
import { ResourceStatusBadge } from '@/components/common/StatusBadge'

export function AdminDashboard() {
  const analytics = api.analytics()
  return (
    <div>
      <Breadcrumbs items={[{ label: 'Administrator' }]} />
      <h1 className="font-display text-4xl">Institution console</h1>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Users', analytics.users],
          ['Resources', analytics.resources],
          ['Bookings', analytics.bookings],
          ['Open incidents', analytics.openIncidents],
        ].map(([label, value]) => (
          <div key={String(label)} className="border-2 border-ink bg-white p-4 shadow-hard">
            <p className="font-mono text-[11px] uppercase tracking-widest text-ink/50">{label}</p>
            <p className="mt-2 font-display text-4xl">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 border-2 border-ink bg-white p-4">
        <h2 className="font-display text-2xl">Resources in circulation by category</h2>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics.byCategory}>
              <CartesianGrid stroke="#D0CEC6" />
              <XAxis dataKey="name" stroke="#171717" />
              <YAxis allowDecimals={false} stroke="#171717" />
              <Tooltip />
              <Bar dataKey="resources" fill="#3457FF" />
              <Bar dataKey="inCirculation" fill="#D7FF45" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export function AdminUsersPage() {
  const store = useMockStore()
  const { push } = useToast()
  const [pending, setPending] = useState<Record<string, Role>>({})

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Users' }]} />
      <h1 className="font-display text-4xl">People</h1>
      <div className="mt-4 overflow-x-auto border-2 border-ink bg-white">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="bg-cream font-mono text-[11px] uppercase">
            <tr>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Email</th>
              <th className="px-3 py-2">Role</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {store.users.map((user) => (
              <tr key={user.id} className="border-t border-line">
                <td className="px-3 py-2">{user.name}</td>
                <td className="px-3 py-2">{user.email}</td>
                <td className="px-3 py-2">
                  <Select
                    label="Role"
                    name={`role-${user.id}`}
                    className="h-9"
                    value={pending[user.id] ?? user.role}
                    onChange={(event) =>
                      setPending((current) => ({ ...current, [user.id]: event.target.value as Role }))
                    }
                    options={[
                      { value: 'student', label: 'Student' },
                      { value: 'owner', label: 'Owner' },
                      { value: 'manager', label: 'Manager' },
                      { value: 'admin', label: 'Admin' },
                    ]}
                  />
                </td>
                <td className="px-3 py-2">
                  <Button
                    size="sm"
                    variant="ink"
                    onClick={() => {
                      const role = pending[user.id] ?? user.role
                      void api.updateUserRole(user.id, role).then(() => {
                        push({ tone: 'success', title: 'Role updated', body: `${user.name} is now ${role}.` })
                      })
                    }}
                  >
                    Save
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function AdminResourcesPage() {
  const store = useMockStore()
  return (
    <div>
      <Breadcrumbs items={[{ label: 'Institutional resources' }]} />
      <h1 className="font-display text-4xl">All listings</h1>
      <ul className="mt-4 divide-y-2 divide-ink border-2 border-ink bg-white">
        {store.resources.map((resource) => (
          <li key={resource.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div>
              <p className="font-semibold">{resource.name}</p>
              <p className="text-xs text-ink/60">
                {resource.department} · {resource.location}
              </p>
            </div>
            <ResourceStatusBadge status={resource.status} />
          </li>
        ))}
      </ul>
    </div>
  )
}

export function AdminCategoriesPage() {
  const store = useMockStore()
  return (
    <div>
      <Breadcrumbs items={[{ label: 'Categories' }]} />
      <h1 className="font-display text-4xl">Categories</h1>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {store.categories.map((category) => (
          <div key={category.id} className="border-2 border-ink bg-white p-4">
            <h2 className="font-display text-2xl">{category.label}</h2>
            <p className="mt-2 text-sm text-ink/70">{category.description}</p>
            <p className="mt-3 font-mono text-xs uppercase">
              {store.resources.filter((item) => item.category === category.name).length} listings
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

export function AdminPoliciesPage() {
  const store = useMockStore()
  return (
    <div>
      <Breadcrumbs items={[{ label: 'Usage policies' }]} />
      <h1 className="font-display text-4xl">Policies</h1>
      <div className="mt-4 space-y-3">
        {store.policies.map((policy) => (
          <article key={policy.id} className="border-2 border-ink bg-white p-4">
            <p className="font-mono text-[11px] uppercase">{policy.category}</p>
            <h2 className="font-display text-2xl">{policy.title}</h2>
            <p className="mt-2 text-sm">{policy.body}</p>
          </article>
        ))}
      </div>
    </div>
  )
}

export function AdminAuditPage() {
  const store = useMockStore()
  const events = store.bookings
    .flatMap((booking) => booking.audit.map((event) => ({ ...event, reference: booking.reference })))
    .sort((a, b) => +new Date(b.at) - +new Date(a.at))
  return (
    <div>
      <Breadcrumbs items={[{ label: 'Audit logs' }]} />
      <h1 className="font-display text-4xl">Audit log</h1>
      <ol className="mt-4 border-2 border-ink bg-white">
        {events.map((event) => (
          <li key={event.id} className="border-b border-line px-4 py-3 text-sm">
            <p className="font-mono text-[11px] uppercase text-ink/50">
              {event.reference} · {formatDateTime(event.at)}
            </p>
            <p>
              <span className="font-semibold">{event.actor}</span> · {event.action} — {event.note}
            </p>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function AdminAnalyticsPage() {
  const analytics = api.analytics()
  const statusData = Object.entries(analytics.statusCounts).map(([name, value]) => ({ name, value }))
  return (
    <div>
      <Breadcrumbs items={[{ label: 'Analytics' }]} />
      <h1 className="font-display text-4xl">Usage analytics</h1>
      <p className="mt-1 text-sm text-ink/70">Computed from the mock store, not placeholder numbers.</p>
      <div className="mt-4 h-72 border-2 border-ink bg-white p-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={statusData}>
            <CartesianGrid stroke="#D0CEC6" />
            <XAxis dataKey="name" stroke="#171717" />
            <YAxis allowDecimals={false} stroke="#171717" />
            <Tooltip />
            <Bar dataKey="value" fill="#FF6B35" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
