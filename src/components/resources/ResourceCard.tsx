import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import type { Resource } from '@/data/types'
import { EligibilityBadge, ResourceStatusBadge } from '@/components/common/StatusBadge'

export function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <article className="flex h-full flex-col border-2 border-ink bg-white shadow-hard">
      <div className="relative border-b-2 border-ink">
        <img
          src={resource.images[0]}
          alt={`${resource.name} in ${resource.location}`}
          className="h-44 w-full object-cover"
        />
        <div className="absolute top-3 left-3">
          <ResourceStatusBadge status={resource.status} />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink/50">
          {resource.category} · {resource.type}
        </p>
        <h3 className="mt-1 font-display text-xl leading-tight">{resource.name}</h3>
        <p className="mt-2 flex items-start gap-1 text-sm text-ink/70">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
          {resource.location}, {resource.building}
        </p>
        <div className="mt-3 flex flex-wrap gap-1">
          {resource.eligibility.slice(0, 2).map((item) => (
            <EligibilityBadge key={item} ok={!resource.restricted} label={item} />
          ))}
        </div>
        <p className="mt-3 text-xs text-ink/60">Owner · {resource.ownerName}</p>
        <Link
          to={`/resources/${resource.id}`}
          className="mt-4 inline-flex h-10 items-center justify-center border-2 border-ink bg-cobalt text-sm font-semibold text-white shadow-hard"
        >
          View details
        </Link>
      </div>
    </article>
  )
}
