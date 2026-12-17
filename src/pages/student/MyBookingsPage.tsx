import { useState } from 'react'
import { BookingCard } from '@/components/bookings/BookingCard'
import { Tabs } from '@/components/ui/Tabs'
import { EmptyState } from '@/components/ui/EmptyState'
import { useAuth } from '@/context/AuthContext'
import { Breadcrumbs } from '@/layouts/Breadcrumbs'
import { useMockStore } from '@/hooks/useMockStore'
import type { BookingStatus } from '@/data/types'

const tabs: { value: 'all' | BookingStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'active', label: 'Active' },
  { value: 'return_pending', label: 'Return pending' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'overdue', label: 'Overdue' },
]

export function MyBookingsPage() {
  const { user } = useAuth()
  const store = useMockStore()
  const [tab, setTab] = useState<(typeof tabs)[number]['value']>('all')
  const list = store.bookings.filter((item) => item.userId === user?.id && (tab === 'all' || item.status === tab))

  return (
    <div>
      <Breadcrumbs items={[{ label: 'My bookings' }]} />
      <h1 className="font-display text-4xl">My bookings</h1>
      <div className="mt-4">
        <Tabs value={tab} onChange={setTab} items={tabs} />
      </div>
      <div className="mt-4 grid gap-3">
        {list.length ? (
          list.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              resource={store.resources.find((item) => item.id === booking.resourceId)}
            />
          ))
        ) : (
          <EmptyState title="No bookings in this view" body="Submit a request from Explore to populate this list." />
        )}
      </div>
    </div>
  )
}
