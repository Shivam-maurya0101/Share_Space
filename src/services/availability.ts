import type { Booking, Resource, TimeSlot } from '@/data/types'
import { occupiesSlot } from '@/services/bookingRules'

export function dayKey(date: Date) {
  return date.toISOString().slice(0, 10)
}

export function buildSlots(
  resource: Resource,
  date: Date,
  bookings: Booking[],
): TimeSlot[] {
  const slots: TimeSlot[] = []
  const startHour = 9
  const endHour = 21
  const step = resource.category === 'space' ? 1 : resource.bookingDurationHours >= 24 ? 8 : 2

  for (let hour = startHour; hour + step <= endHour; hour += step) {
    const start = new Date(date)
    start.setHours(hour, 0, 0, 0)
    const end = new Date(start)
    end.setHours(hour + step, 0, 0, 0)
    const overlapping = bookings.some((booking) => {
      if (booking.resourceId !== resource.id) return false
      if (!occupiesSlot(booking.status)) return false
      const bStart = new Date(booking.start).getTime()
      const bEnd = new Date(booking.end).getTime()
      return start.getTime() < bEnd && end.getTime() > bStart
    })
    const past = start.getTime() < Date.now()
    const blocked = resource.status === 'unavailable' || resource.status === 'maintenance'
    slots.push({
      start: start.toISOString(),
      end: end.toISOString(),
      available: !overlapping && !past && !blocked,
    })
  }
  return slots
}

export function upcomingDays(count = 14) {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() + index)
    return date
  })
}
