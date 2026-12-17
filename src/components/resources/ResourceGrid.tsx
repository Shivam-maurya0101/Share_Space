import { Link } from 'react-router-dom'
import type { Resource } from '@/data/types'
import { ResourceCard } from '@/components/resources/ResourceCard'
import { cn } from '@/utils/cn'

export function ResourceGrid({
  resources,
  layout = 'grid',
}: {
  resources: Resource[]
  layout?: 'grid' | 'list'
}) {
  return (
    <div className={cn(layout === 'grid' ? 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3' : 'grid gap-3')}>
      {resources.map((resource) =>
        layout === 'grid' ? (
          <ResourceCard key={resource.id} resource={resource} />
        ) : (
          <ResourceListRow key={resource.id} resource={resource} />
        ),
      )}
    </div>
  )
}

function ResourceListRow({ resource }: { resource: Resource }) {
  return (
    <Link
      to={`/resources/${resource.id}`}
      className="grid grid-cols-[7rem_1fr] border-2 border-ink bg-white no-underline text-ink sm:grid-cols-[10rem_1fr_auto]"
    >
      <img src={resource.images[0]} alt="" className="h-full min-h-24 w-full object-cover border-r-2 border-ink" />
      <div className="p-3">
        <p className="font-mono text-[11px] uppercase tracking-widest text-ink/50">{resource.category}</p>
        <h3 className="font-display text-lg">{resource.name}</h3>
        <p className="text-sm text-ink/70">{resource.location}</p>
      </div>
      <div className="hidden items-center px-4 sm:flex">
        <span className="border-2 border-ink bg-cobalt px-3 py-2 text-sm font-semibold text-white">Details</span>
      </div>
    </Link>
  )
}
