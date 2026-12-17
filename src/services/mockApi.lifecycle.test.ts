import { beforeEach, describe, expect, it } from 'vitest'
import { mockApi, ApiError } from '@/services/mockApi'
import { getStore, resetStore } from '@/services/mockStore'
import { futureWindow } from '@/test/helpers'

const password = 'sharespace'

async function login(email: string) {
  return mockApi.login(email, password)
}

describe('booking lifecycle', () => {
  beforeEach(() => {
    resetStore()
  })

  it('runs owner list → student request → approve → check-in → reports → return → complete', async () => {
    const owner = await login('priya.raman@riverside.edu')
    const listed = await mockApi.createResource({
      name: 'Oscilloscope Bay A',
      category: 'equipment',
      type: 'Test instrument',
      description: 'Keysight scope for electronics practicals.',
      location: 'EL stores',
      building: 'Engineering Annex',
      campusZone: 'North Campus',
      ownerId: owner.id,
      ownerName: owner.name,
      department: owner.department,
      images: ['https://example.com/scope.jpg'],
      specs: { Bandwidth: '100 MHz' },
      eligibility: ['Enrolled student'],
      trainingRequired: [],
      usageInstructions: 'Return with probes bagged.',
      restricted: false,
      bookingDurationHours: 4,
      capacity: 1,
    })

    const student = await login('maya.chen@riverside.edu')
    const found = await mockApi.listResources({ q: 'Oscilloscope Bay A' })
    expect(found.some((item) => item.id === listed.id)).toBe(true)

    const window = futureWindow(6, 9, 2)
    const request = await mockApi.createBooking({
      resourceId: listed.id,
      userId: student.id,
      purpose: 'Lab report measurements',
      ...window,
    })
    expect(request.status).toBe('pending')
    expect(request.eligibilityOk).toBe(true)
    expect(request.audit.some((event) => event.action === 'Requested')).toBe(true)

    await login('priya.raman@riverside.edu')
    const approved = await mockApi.decideBooking(request.id, 'approve', owner, 'Collect from EL stores.')
    expect(approved.status).toBe('approved')

    await login('maya.chen@riverside.edu')
    const checkedIn = await mockApi.checkIn(approved.reference, student)
    expect(checkedIn.status).toBe('active')
    expect(getStore().resources.find((item) => item.id === listed.id)?.status).toBe('in_use')

    await mockApi.addConditionReport({
      bookingId: checkedIn.id,
      stage: 'before',
      notes: 'Probes present, screen unmarked.',
      photos: [],
      rating: 'good',
      submittedBy: student.name,
    })

    const returned = await mockApi.checkOut(checkedIn.reference, student)
    expect(returned.status).toBe('return_pending')

    await mockApi.addConditionReport({
      bookingId: returned.id,
      stage: 'after',
      notes: 'Returned complete, no new marks.',
      photos: [],
      rating: 'good',
      submittedBy: student.name,
    })

    const completed = await mockApi.checkOut(returned.reference, owner)
    expect(completed.status).toBe('completed')
    expect(getStore().resources.find((item) => item.id === listed.id)?.status).toBe('available')
    const actions = completed.audit.map((event) => event.action)
    expect(actions).toEqual(
      expect.arrayContaining([
        'Requested',
        'Approved',
        'Checked in',
        'Before-use report',
        'Return submitted',
        'Final condition report',
        'Returned',
      ]),
    )
  })

  it('rejects a booking and blocks duplicate decisions', async () => {
    const owner = await login('priya.raman@riverside.edu')
    const student = await login('maya.chen@riverside.edu')
    const window = futureWindow(7, 11, 2)
    const request = await mockApi.createBooking({
      resourceId: 'res_arduino',
      userId: student.id,
      purpose: 'First-year kit practice',
      ...window,
    })
    const rejected = await mockApi.decideBooking(request.id, 'reject', owner, 'Kit reserved for the module.')
    expect(rejected.status).toBe('rejected')
    await expect(mockApi.decideBooking(request.id, 'approve', owner, 'too late')).rejects.toBeInstanceOf(ApiError)
  })

  it('cancels a pending request', async () => {
    const student = await login('maya.chen@riverside.edu')
    const request = await mockApi.createBooking({
      resourceId: 'res_arduino',
      userId: student.id,
      purpose: 'Changed my timetable',
      ...futureWindow(8, 9, 2),
    })
    const cancelled = await mockApi.cancelBooking(request.id, student)
    expect(cancelled.status).toBe('cancelled')
  })

  it('promotes a waitlisted request when the occupying booking is cancelled', async () => {
    const owner = await login('priya.raman@riverside.edu')
    const maya = await login('maya.chen@riverside.edu')
    const window = futureWindow(9, 9, 2)
    const first = await mockApi.createBooking({
      resourceId: 'res_arduino',
      userId: maya.id,
      purpose: 'First claim',
      ...window,
    })
    await mockApi.decideBooking(first.id, 'waitlist', owner, 'Hold the queue.')
    const arjun = await login('arjun.mehta@riverside.edu')
    const second = await mockApi.createBooking({
      resourceId: 'res_arduino',
      userId: arjun.id,
      purpose: 'Second claim after waitlist freed the slot',
      ...window,
    })
    expect(second.status).toBe('pending')
    await mockApi.decideBooking(second.id, 'approve', owner, 'Yours.')
    await mockApi.cancelBooking(second.id, arjun)
    const promoted = getStore().bookings.find((item) => item.id === first.id)
    expect(promoted?.status).toBe('pending')
    expect(promoted?.audit.some((event) => event.action === 'Waitlist promoted')).toBe(true)
  })

  it('blocks booking conflicts and unavailable resources', async () => {
    const student = await login('maya.chen@riverside.edu')
    const window = futureWindow(10, 9, 2)
    await mockApi.createBooking({
      resourceId: 'res_arduino',
      userId: student.id,
      purpose: 'First',
      ...window,
    })
    const arjun = await login('arjun.mehta@riverside.edu')
    await expect(
      mockApi.createBooking({
        resourceId: 'res_arduino',
        userId: arjun.id,
        purpose: 'Clash',
        ...window,
      }),
    ).rejects.toMatchObject({ status: 409 })

    await expect(
      mockApi.createBooking({
        resourceId: 'res_dji',
        userId: student.id,
        purpose: 'Grounded drone',
        ...futureWindow(11, 9, 2),
      }),
    ).rejects.toBeInstanceOf(ApiError)
  })

  it('rejects invalid QR, duplicate check-in and duplicate borrower return', async () => {
    const owner = await login('priya.raman@riverside.edu')
    const student = await login('maya.chen@riverside.edu')
    const request = await mockApi.createBooking({
      resourceId: 'res_arduino',
      userId: student.id,
      purpose: 'QR path',
      ...futureWindow(12, 9, 2),
    })
    await mockApi.decideBooking(request.id, 'approve', owner, 'Ok')
    await expect(mockApi.checkIn('NO-SUCH-CODE', student)).rejects.toBeInstanceOf(ApiError)
    await mockApi.checkIn(request.reference, student)
    await expect(mockApi.checkIn(request.reference, student)).rejects.toMatchObject({
      message: expect.stringMatching(/already checked in/),
    })
    await mockApi.checkOut(request.reference, student)
    await expect(mockApi.checkOut(request.reference, student)).rejects.toMatchObject({
      message: expect.stringMatching(/already waiting/),
    })
  })

  it('stops a student approving someone else’s request', async () => {
    const student = await login('maya.chen@riverside.edu')
    const request = await mockApi.createBooking({
      resourceId: 'res_arduino',
      userId: student.id,
      purpose: 'Should not self-approve',
      ...futureWindow(13, 9, 2),
    })
    await expect(mockApi.decideBooking(request.id, 'approve', student, 'nope')).rejects.toMatchObject({
      status: 403,
    })
  })

  it('records damage as an incident on the booking audit', async () => {
    const student = await login('maya.chen@riverside.edu')
    const incident = await mockApi.addIncident({
      bookingId: 'bkg_r6_active',
      resourceId: 'res_eos_r6',
      reportedBy: student.id,
      title: 'Dented lens hood',
      description: 'Hood cracked on the right tab during collection.',
      severity: 'medium',
      photos: [],
    })
    expect(incident.status).toBe('open')
    const booking = getStore().bookings.find((item) => item.id === 'bkg_r6_active')
    expect(booking?.audit.some((event) => event.action === 'Incident reported')).toBe(true)
  })
})
