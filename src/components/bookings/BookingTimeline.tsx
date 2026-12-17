import type { AuditEvent, Booking } from '@/data/types'
import { formatDateTime } from '@/utils/format'

export function BookingTimeline({ booking }: { booking: Booking }) {
  return (
    <ol className="space-y-0">
      {booking.audit.map((event, index) => (
        <TimelineItem key={event.id} event={event} last={index === booking.audit.length - 1} />
      ))}
    </ol>
  )
}

function TimelineItem({ event, last }: { event: AuditEvent; last: boolean }) {
  return (
    <li className="grid grid-cols-[1rem_1fr] gap-3">
      <div className="flex flex-col items-center">
        <span className="mt-1 h-3 w-3 border-2 border-ink bg-cobalt" />
        {last ? null : <span className="w-0.5 flex-1 bg-ink" />}
      </div>
      <div className="pb-5">
        <p className="font-semibold">{event.action}</p>
        <p className="text-sm text-ink/70">{event.note}</p>
        <p className="mt-1 font-mono text-[11px] uppercase text-ink/50">
          {event.actor} · {formatDateTime(event.at)}
        </p>
      </div>
    </li>
  )
}

export function AuditTimeline({ events }: { events: AuditEvent[] }) {
  return (
    <ol>
      {events.map((event, index) => (
        <TimelineItem key={event.id} event={event} last={index === events.length - 1} />
      ))}
    </ol>
  )
}
