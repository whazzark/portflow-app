import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { expect, test } from 'vitest'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@portflow/design-system/atoms/table'
import { TableDetailRow, TableExpandButton } from '@portflow/design-system/atoms/table-expand'

/** One hold, whose weighings show in a detail row below it. */
function HoldWithWeighings() {
  const [open, setOpen] = useState(false)

  return (
    <Table aria-label="Holds">
      <TableBody>
        <TableRow>
          <TableHead scope="row">Hold 1</TableHead>
          <TableCell>4,210 t</TableCell>
          <TableCell>
            <TableExpandButton
              aria-expanded={open}
              aria-controls="hold-1-weighings"
              aria-label="Weighings of Hold 1"
              onClick={() => setOpen(!open)}
            />
          </TableCell>
        </TableRow>
        <TableDetailRow id="hold-1-weighings" hidden={!open}>
          <TableCell colSpan={3}>12 trucks weighed</TableCell>
        </TableDetailRow>
      </TableBody>
    </Table>
  )
}

test('the expand button opens and closes the detail of a row with the keyboard', async () => {
  render(<HoldWithWeighings />)

  const button = screen.getByRole('button', { name: 'Weighings of Hold 1' })
  expect(button).toHaveAttribute('aria-expanded', 'false')
  expect(screen.queryByText('12 trucks weighed')).not.toBeVisible()
  await userEvent.tab()
  expect(button).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  expect(button).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByText('12 trucks weighed')).toBeVisible()
  await userEvent.keyboard(' ')
  expect(button).toHaveAttribute('aria-expanded', 'false')
})

test('the expand button controls the detail row, a row of the table', async () => {
  render(<HoldWithWeighings />)

  const button = screen.getByRole('button', { name: 'Weighings of Hold 1' })
  await userEvent.click(button)
  const detail = document.getElementById(button.getAttribute('aria-controls') ?? '')
  expect(detail).not.toBeNull()
  expect(within(screen.getByRole('table', { name: 'Holds' })).getAllByRole('row')).toContain(detail)
  expect(within(detail as HTMLElement).getByRole('cell')).toHaveAttribute('colspan', '3')
})

// The chevron points to the row when closed and down to its detail when open; it turns
// at once when the user asks for reduced motion.
test('the chevron of the expand button turns when open, without motion if reduced', () => {
  render(<HoldWithWeighings />)

  const button = screen.getByRole('button', { name: 'Weighings of Hold 1' })
  expect(button).toHaveClass(
    'aria-expanded:[&>svg]:rotate-90',
    '[&>svg]:transition-transform',
    'motion-reduce:[&>svg]:transition-none',
  )
  const chevron = button.querySelector('svg')
  expect(chevron).toHaveClass('lucide-chevron-right')
  expect(chevron).toHaveAttribute('aria-hidden', 'true')
})

test('the expand button is a ghost button of 24px with the focus ring of a control', () => {
  render(<HoldWithWeighings />)

  const button = screen.getByRole('button', { name: 'Weighings of Hold 1' })
  expect(button).toHaveAttribute('type', 'button')
  expect(button).toHaveClass('size-6', 'focus-visible:ring-3', 'focus-visible:ring-ring')
  // The row it sits in is muted when open or hovered, the fill of a hovered ghost button:
  // a hovered expand button darkens to border, as a hovered secondary button does.
  expect(button).toHaveClass('hover:bg-border')
  expect(button).not.toHaveClass('hover:bg-accent')
  expect(button).not.toHaveClass('size-control')
})

// The detail belongs to its row: it shares the fill of the open row, with no line between
// them, does not tint on hover as a row of its own, and wraps its text.
test('the detail row joins the open row above it and does not tint on hover', async () => {
  render(<HoldWithWeighings />)

  await userEvent.click(screen.getByRole('button', { name: 'Weighings of Hold 1' }))
  const row = screen.getByRole('row', { name: /Hold 1/ })
  expect(row).toHaveClass('has-aria-expanded:bg-muted', 'has-aria-expanded:border-b-0')
  const detail = screen.getByText('12 trucks weighed').closest('tr')
  expect(detail).toHaveClass('border-b', 'bg-muted', '[&>td]:whitespace-normal')
  expect(detail?.className).not.toMatch(/hover:/)
})
