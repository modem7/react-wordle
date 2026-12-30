import { render, screen } from '@testing-library/react'

import { DatePickerModal } from './DatePickerModal'

test('the month arrows are named', async () => {
  render(
    <DatePickerModal
      isOpen
      handleSelectDate={() => {}}
      handleClose={() => {}}
    />
  )

  expect(
    await screen.findByRole('button', { name: 'Previous month' })
  ).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Next month' })).toBeInTheDocument()
})
