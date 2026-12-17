import { describe, expect, it } from 'vitest'
import {
  applyOverdue,
  assertCanCancel,
  assertCanCheckIn,
  assertCanDecide,
  canAccessRolePath,
  checkoutOutcome,
  findConflict,
  isEligible,
  occupiesSlot,
  waitlistPositions,
} from '@/services/bookingRules'
import { ApiError } from '@/services/mockApiErrors'
import type { Booking, Resource, SessionUser } from '@/data/types'

const owner: SessionUser = {
  id: 'usr_priya',
  name: 'Priya Raman',
  email: 'priya.raman@riverside.edu',
  department: 'Media Lab',
  role: 'owner',
  verified: true,
  training: [],
}

const student: SessionUser = {
  id: 'usr_maya',
  name: 'Maya Chen',
  email: 'maya.chen@riverside.edu',
  studentId: 'MS20418',
  department: 'Media Studies',
  role: 'student',
  verified: true,
  training: ['Camera handling'],
}

const resource = {
  id: 'res_kit',
  ownerId: 'usr_priya',
  trainingRequired: ['Camera handling'],
  status: 'available',
} as Resource

function booking(status: Booking['status'], extra: Partial<Booking> = {}): Booking {
  return {
    id: 'bkg_1',
    reference: 'SS-TEST-1',
    resourceId: 'res_kit',
    userId: 'usr_maya',
    status,
    start: '2026-11-10T09:00:00.000Z',
    end: '2026-11-10T11:00:00.000Z',
    purpose: 'Test',
    eligibilityOk: true,
    collectionDeadline: '2026-11-10T09:00:00.000Z',
    returnDeadline: '2026-11-10T11:00:00.000Z',
    qrCode: 'SS-TEST-1',
    createdAt: '2026-11-01T09:00:00.000Z',
    audit: [],
    ...extra,
  }
}

describe('eligibility and slots', () => {
  it('requires every listed training item', () => {
    expect(isEligible({ training: ['Camera handling'] }, resource)).toBe(true)
    expect(isEligible({ training: [] }, resource)).toBe(false)
  })

  it('treats waitlisted bookings as non-occupying', () => {
    expect(occupiesSlot('waitlisted')).toBe(false)
    expect(occupiesSlot('pending')).toBe(true)
    expect(findConflict([booking('waitlisted')], 'res_kit', booking('pending').start, booking('pending').end)).toBeUndefined()
    expect(findConflict([booking('pending')], 'res_kit', booking('pending').start, booking('pending').end)?.id).toBe('bkg_1')
  })

  it('orders waitlist by position', () => {
    const ordered = waitlistPositions(
      [
        { resourceId: 'res_kit', position: 2 },
        { resourceId: 'res_kit', position: 1 },
        { resourceId: 'other', position: 1 },
      ],
      'res_kit',
    )
    expect(ordered.map((item) => item.position)).toEqual([1, 2])
  })
})

describe('permissions and transitions', () => {
  it('blocks owner approval until eligibility is cleared', () => {
    expect(() =>
      assertCanDecide(booking('pending', { eligibilityOk: false }), resource, owner, 'approve'),
    ).toThrow(ApiError)
  })

  it('rejects a second check-in', () => {
    expect(() =>
      assertCanCheckIn(booking('active', { checkInAt: '2026-11-10T09:05:00.000Z' }), student, resource),
    ).toThrow(/already checked in/)
  })

  it('students submit return_pending; owners complete', () => {
    expect(checkoutOutcome(booking('active'), student, resource)).toBe('return_pending')
    expect(checkoutOutcome(booking('return_pending'), owner, resource)).toBe('completed')
    expect(() => checkoutOutcome(booking('return_pending'), student, resource)).toThrow(/already waiting/)
  })

  it('stops students cancelling an active loan', () => {
    expect(() => assertCanCancel(booking('active'), student, resource)).toThrow(ApiError)
  })

  it('gates role paths', () => {
    expect(canAccessRolePath('student', '/admin')).toBe(false)
    expect(canAccessRolePath('owner', '/owner/requests')).toBe(true)
    expect(canAccessRolePath('manager', '/dashboard')).toBe(false)
    expect(canAccessRolePath('admin', '/admin/users')).toBe(true)
  })
})

describe('overdue sync', () => {
  it('marks approved and active loans past the return deadline', () => {
    const items = [
      booking('active', { id: 'a', returnDeadline: '2020-01-01T00:00:00.000Z' }),
      booking('pending', { id: 'p', returnDeadline: '2020-01-01T00:00:00.000Z' }),
    ]
    applyOverdue(items, Date.parse('2026-10-31T00:00:00.000Z'))
    expect(items[0].status).toBe('overdue')
    expect(items[1].status).toBe('pending')
  })
})
