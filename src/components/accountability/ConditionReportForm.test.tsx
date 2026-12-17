import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ConditionReportForm } from '@/components/accountability/ConditionReportForm'

describe('ConditionReportForm', () => {
  it('requires a written condition note', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<ConditionReportForm stage="before" onSubmit={onSubmit} />)
    await user.click(screen.getByRole('button', { name: 'Submit report' }))
    expect(await screen.findByText(/at least a short sentence/i)).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits a valid before-use report', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<ConditionReportForm stage="before" onSubmit={onSubmit} />)
    await user.type(screen.getByLabelText('Notes'), 'Body clean, two batteries full.')
    await user.click(screen.getByRole('button', { name: 'Submit report' }))
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ notes: 'Body clean, two batteries full.', rating: 'good' }),
    )
  })
})
