import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { LayoutGrid, List } from 'lucide-react'
import { ResourceFilters, type FilterState } from '@/components/resources/ResourceFilters'
import { ResourceGrid } from '@/components/resources/ResourceGrid'
import { CardSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Breadcrumbs } from '@/layouts/Breadcrumbs'
import { api } from '@/services/api'

export function ExplorePage() {
  const [params, setParams] = useSearchParams()
  const filters: FilterState = {
    q: params.get('q') ?? '',
    category: params.get('category') ?? '',
    availability: params.get('availability') ?? '',
    location: params.get('location') ?? '',
    type: params.get('type') ?? '',
    sort: params.get('sort') ?? 'name',
    date: params.get('date') ?? '',
  }
  const view = (params.get('view') as 'grid' | 'list') || 'grid'

  function write(next: FilterState, nextView = view) {
    const search = new URLSearchParams()
    Object.entries({ ...next, view: nextView }).forEach(([key, value]) => {
      if (value) search.set(key, value)
    })
    setParams(search, { replace: true })
  }

  const catalogue = useQuery({
    queryKey: ['resources', 'all'],
    queryFn: () => api.listResources(),
  })
  const filtered = useQuery({
    queryKey: ['resources', filters],
    queryFn: () => api.listResources(filters),
  })

  const all = catalogue.data ?? []
  const items = filtered.data ?? []
  const locations = useMemo(() => [...new Set(all.map((item) => item.campusZone))], [all])
  const types = useMemo(() => [...new Set(all.map((item) => item.type))], [all])

  return (
    <div className="mx-auto max-w-6xl">
      <Breadcrumbs items={[{ label: 'Explore' }]} />
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl">Campus catalogue</h1>
          <p className="text-sm text-ink/70">Filters are stored in the URL so a search can be shared.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className={`border-2 border-ink p-2 ${view === 'grid' ? 'bg-ink text-paper' : 'bg-white'}`}
            aria-pressed={view === 'grid'}
            aria-label="Grid view"
            onClick={() => write(filters, 'grid')}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            type="button"
            className={`border-2 border-ink p-2 ${view === 'list' ? 'bg-ink text-paper' : 'bg-white'}`}
            aria-pressed={view === 'list'}
            aria-label="List view"
            onClick={() => write(filters, 'list')}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>
      <ResourceFilters value={filters} onChange={(next) => write(next)} locations={locations} types={types} />
      <div className="mt-5">
        {filtered.isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : filtered.isError ? (
          <ErrorState
            body="The resource catalogue could not be loaded."
            onRetry={() => void filtered.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            title="No resources found"
            body="Clear filters or try a broader search. Restricted labs still appear; eligibility is checked at request time."
          />
        ) : (
          <ResourceGrid resources={items} layout={view} />
        )}
      </div>
    </div>
  )
}
