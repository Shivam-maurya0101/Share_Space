import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { QRScanner } from '@/components/accountability/QRScanner'

describe('QRScanner', () => {
  it('does not invent a demo QR when the field is empty', async () => {
    const user = userEvent.setup()
    const onScan = vi.fn()
    render(<QRScanner onScan={onScan} />)
    await user.click(screen.getByRole('button', { name: 'Scan code' }))
    expect(await screen.findByText(/enter a booking reference/i)).toBeInTheDocument()
    expect(onScan).not.toHaveBeenCalled()
  })

  it('submits a typed reference', async () => {
    const user = userEvent.setup()
    const onScan = vi.fn()
    render(<QRScanner onScan={onScan} />)
    await user.type(screen.getByLabelText('Or enter booking reference'), 'SS-20418-23')
    await user.click(screen.getByRole('button', { name: 'Submit reference' }))
    expect(onScan).toHaveBeenCalledWith('SS-20418-23')
  })
})
