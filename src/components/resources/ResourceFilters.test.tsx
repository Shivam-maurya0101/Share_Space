import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ResourceFilters, type FilterState } from '@/components/resources/ResourceFilters'

const empty: FilterState = {
  q: '',
  category: '',
  availability: '',
  location: '',
  type: '',
  sort: 'name',
  date: '',
}

function Harness() {
  const [value, setValue] = useState(empty)
  return (
    <ResourceFilters
      value={value}
      onChange={setValue}
      locations={['East Quad', 'Campus Core']}
      types={['Laptop workstation']}
    />
  )
}

describe('ResourceFilters', () => {
  it('updates search and can clear', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.type(screen.getByLabelText('Search'), 'Canon')
    expect(screen.getByLabelText('Search')).toHaveValue('Canon')
    await user.selectOptions(screen.getByLabelText('Category'), 'equipment')
    expect(screen.getByLabelText('Category')).toHaveValue('equipment')
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(screen.getByLabelText('Search')).toHaveValue('')
    expect(screen.getByLabelText('Category')).toHaveValue('')
  })
})
