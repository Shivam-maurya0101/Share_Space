import type { SessionUser } from '@/data/types'

export function futureWindow(days = 5, hour = 9, length = 2) {
  const start = new Date()
  start.setDate(start.getDate() + days)
  start.setHours(hour, 0, 0, 0)
  const end = new Date(start)
  end.setHours(hour + length, 0, 0, 0)
  return { start: start.toISOString(), end: end.toISOString() }
}

export function asUser(user: SessionUser) {
  return user
}
