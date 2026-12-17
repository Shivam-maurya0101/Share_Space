import type { BookingStatus, ResourceStatus, Role } from '@prisma/client'
import { AppError } from '../middleware/error.js'

export const SLOT_OCCUPYING: BookingStatus[] = [
  'pending',
  'approved',
  'active',
  'overdue',
  'return_pending',
]

export function occupiesSlot(status: BookingStatus) {
  return SLOT_OCCUPYING.includes(status)
}

export function isEligible(userTraining: string[], requiredTraining: string[]) {
  return requiredTraining.every((item) => userTraining.includes(item))
}

export function assertBookableResource(status: ResourceStatus) {
  if (status === 'maintenance' || status === 'unavailable') {
    throw new AppError('This resource is not currently bookable.', 400)
  }
}

export function assertCanDecide(params: {
  bookingStatus: BookingStatus
  eligibilityOk: boolean
  resourceOwnerId: string
  actorId: string
  actorRole: Role
  decision: 'approve' | 'reject' | 'waitlist'
}) {
  const { bookingStatus, eligibilityOk, resourceOwnerId, actorId, actorRole, decision } = params
  if (bookingStatus !== 'pending' && !(bookingStatus === 'waitlisted' && decision === 'approve')) {
    throw new AppError(`Cannot ${decision} a booking that is ${bookingStatus}.`, 400)
  }
  const owns = resourceOwnerId === actorId
  const elevated = actorRole === 'admin' || actorRole === 'manager'
  if (!owns && !elevated) {
    throw new AppError('You are not allowed to decide this request.', 403)
  }
  if (decision === 'approve' && !eligibilityOk) {
    throw new AppError('Training verification is still outstanding.', 400)
  }
}

export function nextDecisionStatus(decision: 'approve' | 'reject' | 'waitlist'): BookingStatus {
  if (decision === 'approve') return 'approved'
  if (decision === 'reject') return 'rejected'
  return 'waitlisted'
}

export function assertCanCancel(params: {
  bookingStatus: BookingStatus
  bookingUserId: string
  resourceOwnerId: string
  actorId: string
  actorRole: Role
}) {
  const { bookingStatus, bookingUserId, resourceOwnerId, actorId, actorRole } = params
  if (!['pending', 'approved', 'waitlisted'].includes(bookingStatus)) {
    throw new AppError('This booking can no longer be cancelled.', 400)
  }
  const allowed =
    actorId === bookingUserId ||
    actorId === resourceOwnerId ||
    actorRole === 'admin' ||
    actorRole === 'manager'
  if (!allowed) {
    throw new AppError('You cannot cancel this booking.', 403)
  }
}

export function assertCanCheckIn(params: {
  bookingStatus: BookingStatus
  checkInAt: Date | null
  bookingUserId: string
  resourceOwnerId: string
  actorId: string
  actorRole: Role
}) {
  const { bookingStatus, checkInAt, bookingUserId, resourceOwnerId, actorId, actorRole } = params
  if (bookingStatus === 'active' && checkInAt) {
    throw new AppError('This booking is already checked in.', 400)
  }
  if (bookingStatus !== 'approved') {
    throw new AppError('This booking is not ready for collection.', 400)
  }
  const allowed =
    actorId === bookingUserId ||
    actorId === resourceOwnerId ||
    actorRole === 'admin' ||
    actorRole === 'manager'
  if (!allowed) {
    throw new AppError('You cannot check in this booking.', 403)
  }
}

export function checkoutOutcome(params: {
  bookingStatus: BookingStatus
  bookingUserId: string
  resourceOwnerId: string
  actorId: string
  actorRole: Role
}): BookingStatus {
  const { bookingStatus, bookingUserId, resourceOwnerId, actorId, actorRole } = params
  const isStaff = actorId === resourceOwnerId || actorRole === 'admin' || actorRole === 'manager'
  const isBorrower = actorId === bookingUserId

  if (!isStaff && !isBorrower) {
    throw new AppError('You cannot return this booking.', 403)
  }
  if (isStaff) {
    if (!['active', 'overdue', 'return_pending'].includes(bookingStatus)) {
      throw new AppError('This booking is not out on loan.', 400)
    }
    return 'completed'
  }
  if (bookingStatus === 'return_pending') {
    throw new AppError('Return is already waiting for owner confirmation.', 400)
  }
  if (!['active', 'overdue'].includes(bookingStatus)) {
    throw new AppError('This booking is not out on loan.', 400)
  }
  return 'return_pending'
}
