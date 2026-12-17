import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from '@/context/AuthContext'
import { ToastProvider } from '@/context/ToastContext'
import { LoginPage } from '@/pages/auth/LoginPage'

function mount() {
  return render(
    <AuthProvider>
      <ToastProvider>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<p>Student desk</p>} />
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    </AuthProvider>,
  )
}

describe('LoginPage', () => {
  it('validates empty credentials', async () => {
    const user = userEvent.setup()
    mount()
    await user.click(screen.getByRole('button', { name: 'Login' }))
    expect(await screen.findByText(/college email address/i)).toBeInTheDocument()
  })

  it('shows an authentication error for a bad password', async () => {
    const user = userEvent.setup()
    mount()
    await user.type(screen.getByLabelText('College email'), 'maya.chen@riverside.edu')
    await user.type(screen.getByLabelText('Password'), 'wrongpass')
    await user.click(screen.getByRole('button', { name: 'Login' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/incorrect/i)
  })

  it('signs a student in from a demo account', async () => {
    const user = userEvent.setup()
    mount()
    await user.click(screen.getByRole('button', { name: /maya.chen@riverside.edu/i }))
    await user.click(screen.getByRole('button', { name: 'Login' }))
    expect(await screen.findByText('Student desk')).toBeInTheDocument()
  })
})
