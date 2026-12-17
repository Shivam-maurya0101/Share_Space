import type {
  Booking,
  BookingStatus,
  ConditionReport,
  Incident,
  Resource,
  SessionUser,
  User,
} from '@/data/types'
import {
  applyOverdue,
  assertBookableResource,
  assertCanCancel,
  assertCanCheckIn,
  assertCanDecide,
  checkoutOutcome,
  findConflict,
  isEligible,
  nextDecisionStatus,
} from '@/services/bookingRules'
import { delay, getStore, mutateStore, persist, uid } from '@/services/mockStore'
import { buildSlots, upcomingDays } from '@/services/availability'
import { ApiError } from '@/services/mockApiErrors'

export { ApiError }

const SESSION_KEY = 'sharespace.session'

function toSession(user: User): SessionUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    studentId: user.studentId,
    department: user.department,
    role: user.role,
    verified: user.verified,
    training: user.training,
  }
}

function syncOverdue() {
  const store = getStore()
  const before = store.bookings.map((item) => item.status).join('|')
  applyOverdue(store.bookings)
  if (store.bookings.map((item) => item.status).join('|') !== before) persist()
}

function findByReference(reference: string) {
  return getStore().bookings.find(
    (item) => item.reference === reference || item.qrCode === reference || item.id === reference,
  )
}

function promoteWaitlist(
  store: ReturnType<typeof getStore>,
  resourceId: string,
) {
  const next = store.waitlist
    .filter((item) => item.resourceId === resourceId)
    .sort((a, b) => a.position - b.position)[0]
  if (!next) return
  const booking = store.bookings.find(
    (item) => item.resourceId === resourceId && item.userId === next.userId && item.status === 'waitlisted',
  )
  if (booking) {
    booking.status = 'pending'
    booking.audit.push({
      id: uid('aud'),
      at: new Date().toISOString(),
      actor: 'System',
      action: 'Waitlist promoted',
      note: 'A slot opened. Request returned to pending for owner review.',
    })
  }
  store.waitlist = store.waitlist.filter((item) => item.id !== next.id)
  store.waitlist
    .filter((item) => item.resourceId === resourceId)
    .sort((a, b) => a.position - b.position)
    .forEach((item, index) => {
      item.position = index + 1
    })
}

function notify(userId: string, title: string, body: string, href: string) {
  mutateStore((store) => {
    store.notifications.unshift({
      id: uid('nt'),
      userId,
      title,
      body,
      href,
      read: false,
      createdAt: new Date().toISOString(),
    })
  })
}

export const mockApi = {
  async login(email: string, password: string) {
    await delay()
    const user = getStore().users.find(
      (item) => item.email.toLowerCase() === email.toLowerCase(),
    )
    if (!user || user.password !== password) {
      throw new ApiError('College email or password is incorrect.', 401)
    }
    const session = toSession(user)
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    return session
  },

  async register(input: {
    name: string
    email: string
    studentId: string
    department: string
    password: string
  }) {
    await delay()
    const store = getStore()
    if (store.users.some((item) => item.email.toLowerCase() === input.email.toLowerCase())) {
      throw new ApiError('An account with that college email already exists.')
    }
    const user: User = {
      id: uid('usr'),
      name: input.name,
      email: input.email,
      studentId: input.studentId,
      department: input.department,
      role: 'student',
      verified: false,
      training: [],
      password: input.password,
    }
    mutateStore((draft) => {
      draft.users.push(user)
    })
    const session = toSession(user)
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    return session
  },

  async me() {
    await delay(160)
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) throw new ApiError('Not signed in.', 401)
    let session: SessionUser
    try {
      session = JSON.parse(raw) as SessionUser
    } catch {
      localStorage.removeItem(SESSION_KEY)
      throw new ApiError('Session expired.', 401)
    }
    if (!session?.id) {
      localStorage.removeItem(SESSION_KEY)
      throw new ApiError('Session expired.', 401)
    }
    const user = getStore().users.find((item) => item.id === session.id)
    if (!user) throw new ApiError('Session expired.', 401)
    return toSession(user)
  },

  logout() {
    localStorage.removeItem(SESSION_KEY)
  },

  async listResources(params?: {
    q?: string
    category?: string
    availability?: string
    location?: string
    type?: string
    sort?: string
    date?: string
  }) {
    await delay()
    let items = [...getStore().resources]
    const q = params?.q?.toLowerCase().trim()
    if (q) {
      items = items.filter((item) =>
        [item.name, item.location, item.department, item.type, item.description]
          .join(' ')
          .toLowerCase()
          .includes(q),
      )
    }
    if (params?.category) items = items.filter((item) => item.category === params.category)
    if (params?.location) items = items.filter((item) => item.campusZone === params.location)
    if (params?.type) items = items.filter((item) => item.type === params.type)
    if (params?.availability === 'available') {
      items = items.filter((item) => item.status === 'available')
    }
    if (params?.availability === 'in_use') {
      items = items.filter((item) => item.status === 'in_use')
    }
    if (params?.date) {
      const day = new Date(`${params.date}T12:00:00`)
      items = items.filter((item) =>
        buildSlots(item, day, getStore().bookings).some((slot) => slot.available),
      )
    }
    const sort = params?.sort ?? 'name'
    items.sort((a, b) => {
      if (sort === 'location') return a.location.localeCompare(b.location)
      if (sort === 'status') return a.status.localeCompare(b.status)
      return a.name.localeCompare(b.name)
    })
    return items
  },

  async getResource(id: string) {
    await delay()
    const resource = getStore().resources.find((item) => item.id === id)
    if (!resource) throw new ApiError('Resource not found.', 404)
    return resource
  },

  async markViewed(resourceId: string, userId: string) {
    mutateStore((store) => {
      const resource = store.resources.find((item) => item.id === resourceId)
      if (!resource) return
      resource.recentlyViewedBy = [
        userId,
        ...resource.recentlyViewedBy.filter((id) => id !== userId),
      ].slice(0, 8)
    })
  },

  async createResource(input: Omit<Resource, 'id' | 'recentlyViewedBy' | 'status'> & { status?: Resource['status'] }) {
    await delay()
    const resource: Resource = {
      ...input,
      id: uid('res'),
      status: input.status ?? 'available',
      recentlyViewedBy: [],
    }
    mutateStore((store) => {
      store.resources.unshift(resource)
    })
    return resource
  },

  async updateResource(id: string, patch: Partial<Resource>) {
    await delay()
    let updated: Resource | undefined
    mutateStore((store) => {
      const resource = store.resources.find((item) => item.id === id)
      if (!resource) return
      Object.assign(resource, patch)
      updated = resource
    })
    if (!updated) throw new ApiError('Resource not found.', 404)
    return updated
  },

  async deleteResource(id: string) {
    await delay()
    mutateStore((store) => {
      store.resources = store.resources.filter((item) => item.id !== id)
    })
  },

  resourceSlots(resource: Resource, date: Date) {
    return buildSlots(resource, date, getStore().bookings)
  },

  calendar(resource: Resource) {
    return upcomingDays(14).map((date) => ({
      date: date.toISOString(),
      slots: buildSlots(resource, date, getStore().bookings),
    }))
  },

  async listBookings(filters?: { userId?: string; ownerId?: string; status?: BookingStatus }) {
    await delay()
    syncOverdue()
    const store = getStore()
    return store.bookings.filter((booking) => {
      if (filters?.userId && booking.userId !== filters.userId) return false
      if (filters?.status && booking.status !== filters.status) return false
      if (filters?.ownerId) {
        const resource = store.resources.find((item) => item.id === booking.resourceId)
        if (resource?.ownerId !== filters.ownerId) return false
      }
      return true
    })
  },

  async getBooking(id: string) {
    await delay()
    syncOverdue()
    const booking = getStore().bookings.find((item) => item.id === id)
    if (!booking) throw new ApiError('Booking not found.', 404)
    return booking
  },

  async createBooking(input: {
    resourceId: string
    userId: string
    start: string
    end: string
    purpose: string
  }) {
    await delay()
    const store = getStore()
    const resource = store.resources.find((item) => item.id === input.resourceId)
    const user = store.users.find((item) => item.id === input.userId)
    if (!resource || !user) throw new ApiError('Resource or user missing.')
    assertBookableResource(resource)
    if (findConflict(store.bookings, resource.id, input.start, input.end)) {
      throw new ApiError('That slot is no longer available.', 409)
    }

    const eligibilityOk = isEligible(user, resource)
    const booking: Booking = {
      id: uid('bkg'),
      reference: `SS-${(user.studentId ?? 'STAFF').slice(-5)}-${Math.floor(10 + Math.random() * 89)}`,
      resourceId: resource.id,
      userId: user.id,
      status: 'pending',
      start: input.start,
      end: input.end,
      purpose: input.purpose,
      eligibilityOk,
      collectionDeadline: input.start,
      returnDeadline: input.end,
      qrCode: '',
      createdAt: new Date().toISOString(),
      audit: [
        {
          id: uid('aud'),
          at: new Date().toISOString(),
          actor: user.name,
          action: 'Requested',
          note: eligibilityOk
            ? 'Eligibility checks passed.'
            : 'Submitted — training verification required.',
        },
      ],
    }
    booking.qrCode = booking.reference
    mutateStore((draft) => {
      draft.bookings.unshift(booking)
    })
    notify(resource.ownerId, 'New booking request', `${user.name} requested ${resource.name}.`, '/owner/requests')
    if (resource.restricted) {
      notify('usr_nina', 'Restricted access request', `${resource.name} needs manager review.`, '/manager/access')
    }
    return booking
  },

  async decideBooking(id: string, decision: 'approve' | 'reject' | 'waitlist', actor: SessionUser, note: string) {
    await delay()
    const current = getStore().bookings.find((item) => item.id === id)
    if (!current) throw new ApiError('Booking not found.', 404)
    const resource = getStore().resources.find((item) => item.id === current.resourceId)
    if (!resource) throw new ApiError('Resource not found.', 404)
    assertCanDecide(current, resource, actor, decision)
    if (decision === 'approve' && findConflict(getStore().bookings, resource.id, current.start, current.end, current.id)) {
      throw new ApiError('That slot is no longer available.', 409)
    }
    let booking: Booking | undefined
    mutateStore((store) => {
      booking = store.bookings.find((item) => item.id === id)
      if (!booking) return
      booking.status = nextDecisionStatus(decision)
      booking.approvalNote = note
      if (decision === 'waitlist') {
        booking.waitlistPosition =
          store.waitlist.filter((item) => item.resourceId === booking?.resourceId).length + 1
        store.waitlist.push({
          id: uid('wl'),
          resourceId: booking.resourceId,
          userId: booking.userId,
          createdAt: new Date().toISOString(),
          position: booking.waitlistPosition,
        })
      }
      if (decision === 'reject') {
        promoteWaitlist(store, booking.resourceId)
      }
      booking.audit.push({
        id: uid('aud'),
        at: new Date().toISOString(),
        actor: actor.name,
        action: decision === 'approve' ? 'Approved' : decision === 'reject' ? 'Rejected' : 'Waitlisted',
        note,
      })
    })
    if (!booking) throw new ApiError('Booking not found.', 404)
    const href = `/booking/${booking.id}`
    notify(
      booking.userId,
      `Request ${booking.status}`,
      note || `Your booking ${booking.reference} is now ${booking.status}.`,
      href,
    )
    return booking
  },

  async cancelBooking(id: string, actor: SessionUser) {
    await delay()
    const current = getStore().bookings.find((item) => item.id === id)
    if (!current) throw new ApiError('Booking not found.', 404)
    const resource = getStore().resources.find((item) => item.id === current.resourceId)
    if (!resource) throw new ApiError('Resource not found.', 404)
    assertCanCancel(current, actor, resource)
    let booking: Booking | undefined
    mutateStore((store) => {
      booking = store.bookings.find((item) => item.id === id)
      if (!booking) return
      booking.status = 'cancelled'
      booking.audit.push({
        id: uid('aud'),
        at: new Date().toISOString(),
        actor: actor.name,
        action: 'Cancelled',
        note: 'Cancelled by requester.',
      })
      promoteWaitlist(store, booking.resourceId)
    })
    if (!booking) throw new ApiError('Booking not found.', 404)
    return booking
  },

  async joinWaitlist(resourceId: string, userId: string) {
    await delay()
    const store = getStore()
    const existing = store.waitlist.find(
      (item) => item.resourceId === resourceId && item.userId === userId,
    )
    if (existing) return existing
    const position = store.waitlist.filter((item) => item.resourceId === resourceId).length + 1
    const entry = {
      id: uid('wl'),
      resourceId,
      userId,
      createdAt: new Date().toISOString(),
      position,
    }
    mutateStore((draft) => {
      draft.waitlist.push(entry)
    })
    return entry
  },

  async checkIn(reference: string, actor: SessionUser) {
    await delay()
    syncOverdue()
    const current = findByReference(reference)
    if (!current) throw new ApiError('QR code does not match an approved booking.', 404)
    const resource = getStore().resources.find((item) => item.id === current.resourceId)
    if (!resource) throw new ApiError('Resource not found.', 404)
    assertCanCheckIn(current, actor, resource)
    let booking: Booking | undefined
    mutateStore((store) => {
      booking = store.bookings.find((item) => item.id === current.id)
      if (!booking) return
      booking.status = 'active'
      booking.checkInAt = new Date().toISOString()
      booking.audit.push({
        id: uid('aud'),
        at: booking.checkInAt,
        actor: actor.name,
        action: 'Checked in',
        note: `QR ${booking.reference} accepted.`,
      })
      const listed = store.resources.find((item) => item.id === booking?.resourceId)
      if (listed) listed.status = 'in_use'
    })
    if (!booking) throw new ApiError('QR code does not match an approved booking.', 404)
    return booking
  },

  async checkOut(reference: string, actor: SessionUser) {
    await delay()
    syncOverdue()
    const current = findByReference(reference)
    if (!current) throw new ApiError('QR code does not match an active loan.', 404)
    const resource = getStore().resources.find((item) => item.id === current.resourceId)
    if (!resource) throw new ApiError('Resource not found.', 404)
    const nextStatus = checkoutOutcome(current, actor, resource)
    let booking: Booking | undefined
    mutateStore((store) => {
      booking = store.bookings.find((item) => item.id === current.id)
      if (!booking) return
      booking.status = nextStatus
      booking.checkOutAt = new Date().toISOString()
      booking.audit.push({
        id: uid('aud'),
        at: booking.checkOutAt,
        actor: actor.name,
        action: nextStatus === 'completed' ? 'Returned' : 'Return submitted',
        note:
          nextStatus === 'completed'
            ? `QR ${booking.reference} closed by owner.`
            : `QR ${booking.reference} waiting for owner confirmation.`,
      })
      if (nextStatus === 'completed') {
        const listed = store.resources.find((item) => item.id === booking?.resourceId)
        if (listed) listed.status = 'available'
        promoteWaitlist(store, booking.resourceId)
      }
    })
    if (!booking) throw new ApiError('QR code does not match an active loan.', 404)
    return booking
  },

  async addConditionReport(input: Omit<ConditionReport, 'id' | 'submittedAt'>) {
    await delay()
    const booking = getStore().bookings.find((item) => item.id === input.bookingId)
    if (!booking) throw new ApiError('Booking not found.', 404)
    const duplicate = getStore().conditionReports.find(
      (item) => item.bookingId === input.bookingId && item.stage === input.stage,
    )
    if (duplicate) throw new ApiError(`A ${input.stage}-use condition report already exists.`)
    const report: ConditionReport = {
      ...input,
      id: uid('cr'),
      submittedAt: new Date().toISOString(),
    }
    mutateStore((store) => {
      store.conditionReports.push(report)
      const target = store.bookings.find((item) => item.id === input.bookingId)
      target?.audit.push({
        id: uid('aud'),
        at: report.submittedAt,
        actor: input.submittedBy,
        action: input.stage === 'before' ? 'Before-use report' : 'Final condition report',
        note: `${input.rating}: ${input.notes}`,
      })
    })
    return report
  },

  async addIncident(input: Omit<Incident, 'id' | 'createdAt' | 'status'>) {
    await delay()
    const incident: Incident = {
      ...input,
      id: uid('inc'),
      createdAt: new Date().toISOString(),
      status: 'open',
    }
    mutateStore((store) => {
      store.incidents.unshift(incident)
      if (input.bookingId) {
        const booking = store.bookings.find((item) => item.id === input.bookingId)
        booking?.audit.push({
          id: uid('aud'),
          at: incident.createdAt,
          actor: incident.reportedBy,
          action: 'Incident reported',
          note: incident.title,
        })
      }
    })
    notify('usr_nina', 'Incident reported', incident.title, '/manager/incidents')
    return incident
  },

  async updateIncident(id: string, status: Incident['status']) {
    await delay()
    let incident: Incident | undefined
    mutateStore((store) => {
      incident = store.incidents.find((item) => item.id === id)
      if (incident) incident.status = status
    })
    if (!incident) throw new ApiError('Incident not found.', 404)
    return incident
  },

  async grantTraining(userId: string, training: string, actor: SessionUser) {
    await delay()
    mutateStore((store) => {
      const user = store.users.find((item) => item.id === userId)
      if (user && !user.training.includes(training)) user.training.push(training)
      store.bookings
        .filter((booking) => booking.userId === userId && booking.status === 'pending')
        .forEach((booking) => {
          const resource = store.resources.find((item) => item.id === booking.resourceId)
          if (!resource) return
          const userRecord = store.users.find((item) => item.id === userId)
          booking.eligibilityOk = Boolean(userRecord && isEligible(userRecord, resource))
          booking.audit.push({
            id: uid('aud'),
            at: new Date().toISOString(),
            actor: actor.name,
            action: 'Training verified',
            note: training,
          })
        })
    })
  },

  async updateUserRole(userId: string, role: User['role']) {
    await delay()
    mutateStore((store) => {
      const user = store.users.find((item) => item.id === userId)
      if (user) user.role = role
    })
  },

  async markNotificationRead(id: string) {
    mutateStore((store) => {
      const item = store.notifications.find((entry) => entry.id === id)
      if (item) item.read = true
    })
  },

  analytics() {
    const store = getStore()
    const byCategory = store.categories.map((category) => {
      const list = store.resources.filter((item) => item.category === category.name)
      const active = store.bookings.filter((booking) => {
        const resource = store.resources.find((item) => item.id === booking.resourceId)
        return resource?.category === category.name && ['active', 'approved', 'overdue'].includes(booking.status)
      }).length
      return {
        name: category.label,
        resources: list.length,
        inCirculation: active,
      }
    })
    const statusCounts = store.bookings.reduce<Record<string, number>>((acc, booking) => {
      acc[booking.status] = (acc[booking.status] ?? 0) + 1
      return acc
    }, {})
    return {
      users: store.users.length,
      resources: store.resources.length,
      bookings: store.bookings.length,
      openIncidents: store.incidents.filter((item) => item.status !== 'resolved').length,
      byCategory,
      statusCounts,
    }
  },
}
