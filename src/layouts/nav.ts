import type { Role } from '@/data/types'

export interface NavItem {
  to: string
  label: string
}

export const roleNav: Record<Role, NavItem[]> = {
  student: [
    { to: '/dashboard', label: 'Overview' },
    { to: '/explore', label: 'Explore Resources' },
    { to: '/my-bookings', label: 'My Bookings' },
    { to: '/waiting-list', label: 'Waiting List' },
    { to: '/checkin', label: 'QR handover' },
    { to: '/activity', label: 'Activity History' },
    { to: '/profile', label: 'Profile' },
  ],
  owner: [
    { to: '/owner/dashboard', label: 'Overview' },
    { to: '/owner/resources', label: 'My Resources' },
    { to: '/owner/requests', label: 'Booking Requests' },
    { to: '/owner/borrowings', label: 'Active Borrowings' },
    { to: '/owner/returns', label: 'Returns' },
    { to: '/owner/history', label: 'Resource History' },
    { to: '/checkin', label: 'QR handover' },
    { to: '/profile', label: 'Profile' },
  ],
  manager: [
    { to: '/manager', label: 'Overview' },
    { to: '/manager/verification', label: 'Verification Queue' },
    { to: '/manager/access', label: 'Restricted Access' },
    { to: '/manager/incidents', label: 'Incidents' },
    { to: '/manager/inspections', label: 'Inspection History' },
    { to: '/profile', label: 'Profile' },
  ],
  admin: [
    { to: '/admin', label: 'Overview' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/resources', label: 'Resources' },
    { to: '/admin/categories', label: 'Categories' },
    { to: '/admin/policies', label: 'Usage Policies' },
    { to: '/admin/audit', label: 'Audit Logs' },
    { to: '/admin/analytics', label: 'Analytics' },
    { to: '/profile', label: 'Profile' },
  ],
}

export const roleHome: Record<Role, string> = {
  student: '/dashboard',
  owner: '/owner/dashboard',
  manager: '/manager',
  admin: '/admin',
}

export const roleLabel: Record<Role, string> = {
  student: 'Student',
  owner: 'Resource owner',
  manager: 'Lab manager',
  admin: 'Administrator',
}
