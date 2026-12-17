export type Role = 'student' | 'owner' | 'manager' | 'admin'

export type ResourceCategory = 'equipment' | 'laboratory' | 'space'

export type ResourceStatus = 'available' | 'in_use' | 'unavailable' | 'maintenance'

export type BookingStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'waitlisted'
  | 'active'
  | 'return_pending'
  | 'completed'
  | 'cancelled'
  | 'overdue'

export type IncidentSeverity = 'low' | 'medium' | 'high'

export interface User {
  id: string
  name: string
  email: string
  studentId?: string
  department: string
  role: Role
  verified: boolean
  training: string[]
  password: string
}

export interface TimeSlot {
  start: string
  end: string
  available: boolean
}

export interface Resource {
  id: string
  name: string
  category: ResourceCategory
  type: string
  description: string
  location: string
  building: string
  campusZone: string
  ownerId: string
  ownerName: string
  department: string
  images: string[]
  specs: Record<string, string>
  eligibility: string[]
  trainingRequired: string[]
  usageInstructions: string
  deposit?: number
  status: ResourceStatus
  restricted: boolean
  bookingDurationHours: number
  capacity: number
  recentlyViewedBy: string[]
}

export interface ConditionReport {
  id: string
  bookingId: string
  stage: 'before' | 'after'
  notes: string
  photos: string[]
  rating: 'excellent' | 'good' | 'fair' | 'damaged'
  submittedAt: string
  submittedBy: string
}

export interface Incident {
  id: string
  bookingId?: string
  resourceId: string
  reportedBy: string
  title: string
  description: string
  severity: IncidentSeverity
  status: 'open' | 'reviewing' | 'resolved'
  createdAt: string
  photos: string[]
}

export interface AuditEvent {
  id: string
  at: string
  actor: string
  action: string
  note: string
}

export interface Booking {
  id: string
  reference: string
  resourceId: string
  userId: string
  status: BookingStatus
  start: string
  end: string
  purpose: string
  eligibilityOk: boolean
  approvalNote?: string
  collectionDeadline: string
  returnDeadline: string
  checkInAt?: string
  checkOutAt?: string
  qrCode: string
  waitlistPosition?: number
  createdAt: string
  audit: AuditEvent[]
}

export interface WaitlistEntry {
  id: string
  resourceId: string
  userId: string
  createdAt: string
  position: number
}

export interface NotificationItem {
  id: string
  userId: string
  title: string
  body: string
  read: boolean
  href: string
  createdAt: string
}

export interface UsagePolicy {
  id: string
  title: string
  body: string
  category: string
}

export interface CategoryRecord {
  id: string
  name: ResourceCategory
  label: string
  description: string
}

export interface AppStore {
  users: User[]
  resources: Resource[]
  bookings: Booking[]
  waitlist: WaitlistEntry[]
  conditionReports: ConditionReport[]
  incidents: Incident[]
  notifications: NotificationItem[]
  policies: UsagePolicy[]
  categories: CategoryRecord[]
}

export interface SessionUser {
  id: string
  name: string
  email: string
  studentId?: string
  department: string
  role: Role
  verified: boolean
  training: string[]
}
