import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from '@/context/AuthContext'
import { ToastProvider } from '@/context/ToastContext'
import { OwnerRequestsPage } from '@/pages/owner/OwnerRequestsPage'
import { mockApi } from '@/services/mockApi'
import { futureWindow } from '@/test/helpers'

describe('OwnerRequestsPage', () => {
  it('asks for confirmation before approving', async () => {
    const user = userEvent.setup()
    const student = await mockApi.login('maya.chen@riverside.edu', 'sharespace')
    await mockApi.createBooking({
      resourceId: 'res_arduino',
      userId: student.id,
      purpose: 'Module kit for week four practicals',
      ...futureWindow(6, 9, 2),
    })
    await mockApi.login('priya.raman@riverside.edu', 'sharespace')

    render(
      <AuthProvider>
        <ToastProvider>
          <MemoryRouter>
            <OwnerRequestsPage />
          </MemoryRouter>
        </ToastProvider>
      </AuthProvider>,
    )

    expect(await screen.findByText(/Electronics project kit/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Approve' }))
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Confirm' }))
    expect(await screen.findByText(/No pending requests/i)).toBeInTheDocument()
  })
})
