import type { TimeSlot } from '@/data/types'
import { cn } from '@/utils/cn'
import { formatDate } from '@/utils/format'

interface Day {
  date: string
  slots: TimeSlot[]
}

interface Props {
  days: Day[]
  selected?: TimeSlot | null
  onSelect: (slot: TimeSlot) => void
}

export function AvailabilityCalendar({ days, selected, onSelect }: Props) {
  return (
    <div className="space-y-3">
      {days.map((day) => {
        const date = new Date(day.date)
        const available = day.slots.filter((slot) => slot.available).length
        return (
          <div key={day.date} className="border-2 border-ink bg-white p-3">
            <div className="mb-2 flex items-baseline justify-between">
              <p className="font-display text-lg">{formatDate(day.date)}</p>
              <p className="font-mono text-xs uppercase">
                {available} open / {day.slots.length} slots
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {day.slots.map((slot) => {
                const label = `${new Date(slot.start).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}–${new Date(slot.end).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`
                const isSelected = selected?.start === slot.start
                return (
                  <button
                    key={slot.start}
                    type="button"
                    disabled={!slot.available}
                    onClick={() => onSelect(slot)}
                    className={cn(
                      'border-2 border-ink px-2 py-1 font-mono text-xs',
                      !slot.available && 'cursor-not-allowed bg-cream text-ink/40',
                      slot.available && !isSelected && 'bg-white hover:bg-lime',
                      isSelected && 'bg-cobalt text-white',
                    )}
                  >
                    <span className="sr-only">{date.toDateString()} </span>
                    {label}
                    <span className="sr-only">{slot.available ? ' available' : ' unavailable'}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
