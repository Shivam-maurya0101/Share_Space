import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from '@/context/AuthContext'
import { ToastProvider } from '@/context/ToastContext'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { mockApi } from '@/services/mockApi'

async function mountAs(email: string) {
  await mockApi.login(email, 'sharespace')
  return render(
    <AuthProvider>
      <ToastProvider>
        <MemoryRouter>
          <DashboardLayout />
        </MemoryRouter>
      </ToastProvider>
    </AuthProvider>,
  )
}

describe('role-aware navigation', () => {
  it('shows student tools only for Maya', async () => {
    await mountAs('maya.chen@riverside.edu')
    expect(await screen.findByRole('link', { name: 'My Bookings' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Users' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Booking Requests' })).not.toBeInTheDocument()
  })

  it('shows owner tools for Priya', async () => {
    await mountAs('priya.raman@riverside.edu')
    expect(await screen.findByRole('link', { name: 'Booking Requests' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'My Bookings' })).not.toBeInTheDocument()
  })
})
