import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { IncidentReportForm } from '@/components/accountability/IncidentReportForm'

describe('IncidentReportForm', () => {
  it('validates title and description', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<IncidentReportForm onSubmit={onSubmit} />)
    await user.click(screen.getByRole('button', { name: 'File incident' }))
    expect(await screen.findByText(/clear title/i)).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
