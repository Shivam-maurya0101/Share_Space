import type { Booking, BookingStatus, Resource, Role, SessionUser, User } from '@/data/types'
import { ApiError } from '@/services/mockApiErrors'

export const SLOT_OCCUPYING: BookingStatus[] = [
  'pending',
  'approved',
  'active',
  'overdue',
  'return_pending',
]

const DECISIONS: Record<'approve' | 'reject' | 'waitlist', BookingStatus> = {
  approve: 'approved',
  reject: 'rejected',
  waitlist: 'waitlisted',
}

export function occupiesSlot(status: BookingStatus) {
  return SLOT_OCCUPYING.includes(status)
}

export function isEligible(user: Pick<User, 'training'>, resource: Pick<Resource, 'trainingRequired'>) {
  return resource.trainingRequired.every((item) => user.training.includes(item))
}

export function slotsOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string) {
  return new Date(aStart).getTime() < new Date(bEnd).getTime() && new Date(aEnd).getTime() > new Date(bStart).getTime()
}

export function findConflict(
  bookings: Booking[],
  resourceId: string,
  start: string,
  end: string,
  ignoreId?: string,
) {
  return bookings.find(
    (booking) =>
      booking.resourceId === resourceId &&
      booking.id !== ignoreId &&
      occupiesSlot(booking.status) &&
      slotsOverlap(start, end, booking.start, booking.end),
  )
}

export function assertBookableResource(resource: Resource) {
  if (resource.status === 'maintenance' || resource.status === 'unavailable') {
    throw new ApiError('This resource is not currently bookable.')
  }
}

export function assertCanDecide(
  booking: Booking,
  resource: Resource,
  actor: SessionUser,
  decision: 'approve' | 'reject' | 'waitlist',
) {
  if (booking.status !== 'pending' && !(booking.status === 'waitlisted' && decision === 'approve')) {
    throw new ApiError(`Cannot ${decision} a booking that is ${booking.status}.`)
  }
  const owns = resource.ownerId === actor.id
  const elevated = actor.role === 'admin' || actor.role === 'manager'
  if (!owns && !elevated) {
    throw new ApiError('You are not allowed to decide this request.', 403)
  }
  if (decision === 'approve' && !booking.eligibilityOk) {
    throw new ApiError('Training verification is still outstanding.')
  }
}

export function nextDecisionStatus(decision: 'approve' | 'reject' | 'waitlist'): BookingStatus {
  return DECISIONS[decision]
}

export function assertCanCancel(booking: Booking, actor: SessionUser, resource: Resource) {
  if (!['pending', 'approved', 'waitlisted'].includes(booking.status)) {
    throw new ApiError('This booking can no longer be cancelled.')
  }
  const allowed =
    actor.id === booking.userId ||
    actor.id === resource.ownerId ||
    actor.role === 'admin' ||
    actor.role === 'manager'
  if (!allowed) {
    throw new ApiError('You cannot cancel this booking.', 403)
  }
}

export function assertCanCheckIn(booking: Booking, actor: SessionUser, resource: Resource) {
  if (booking.status === 'active' && booking.checkInAt) {
    throw new ApiError('This booking is already checked in.')
  }
  if (booking.status !== 'approved') {
    throw new ApiError('This booking is not ready for collection.')
  }
  const allowed =
    actor.id === booking.userId ||
    actor.id === resource.ownerId ||
    actor.role === 'admin' ||
    actor.role === 'manager'
  if (!allowed) {
    throw new ApiError('You cannot check in this booking.', 403)
  }
}

export function checkoutOutcome(booking: Booking, actor: SessionUser, resource: Resource): BookingStatus {
  const isStaff = actor.id === resource.ownerId || actor.role === 'admin' || actor.role === 'manager'
  const isBorrower = actor.id === booking.userId

  if (!isStaff && !isBorrower) {
    throw new ApiError('You cannot return this booking.', 403)
  }

  if (isStaff) {
    if (!['active', 'overdue', 'return_pending'].includes(booking.status)) {
      throw new ApiError('This booking is not out on loan.')
    }
    if (booking.status === 'completed') {
      throw new ApiError('This booking is already completed.')
    }
    return 'completed'
  }

  if (booking.status === 'return_pending') {
    throw new ApiError('Return is already waiting for owner confirmation.')
  }
  if (!['active', 'overdue'].includes(booking.status)) {
    throw new ApiError('This booking is not out on loan.')
  }
  return 'return_pending'
}

export function applyOverdue(bookings: Booking[], now = Date.now()) {
  bookings.forEach((booking) => {
    if (!['approved', 'active'].includes(booking.status)) return
    if (new Date(booking.returnDeadline).getTime() >= now) return
    booking.status = 'overdue'
    booking.audit.push({
      id: `aud_overdue_${booking.id}`,
      at: new Date(now).toISOString(),
      actor: 'System',
      action: 'Marked overdue',
      note: 'Return window closed.',
    })
  })
}

export function canAccessRolePath(role: Role, pathname: string) {
  if (pathname.startsWith('/owner')) return role === 'owner'
  if (pathname.startsWith('/manager')) return role === 'manager'
  if (pathname.startsWith('/admin')) return role === 'admin'
  if (['/dashboard', '/my-bookings', '/waiting-list', '/activity'].includes(pathname)) {
    return role === 'student'
  }
  return true
}

export function waitlistPositions(entries: { resourceId: string; position: number }[], resourceId: string) {
  return entries
    .filter((item) => item.resourceId === resourceId)
    .sort((a, b) => a.position - b.position)
}
