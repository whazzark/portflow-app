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
import {
  TableDetailCell,
  TableDetailRow,
  TableExpandButton,
} from '@portflow/design-system/atoms/table-expand'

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
        <TableDetailRow id="hold-1-weighings" open={open}>
          <TableDetailCell colSpan={3}>12 trucks weighed</TableDetailCell>
        </TableDetailRow>
      </TableBody>
    </Table>
  )
}

/** The row of the detail of Hold 1. */
function detailRow() {
  return screen.getByText('12 trucks weighed').closest('tr')
}

test('the expand button opens and closes the detail of a row with the keyboard', async () => {
  render(<HoldWithWeighings />)

  const button = screen.getByRole('button', { name: 'Weighings of Hold 1' })
  expect(button).toHaveAttribute('aria-expanded', 'false')
  expect(detailRow()).toHaveAttribute('data-state', 'closed')
  await userEvent.tab()
  expect(button).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  expect(button).toHaveAttribute('aria-expanded', 'true')
  expect(detailRow()).toHaveAttribute('data-state', 'open')
  await userEvent.keyboard(' ')
  expect(button).toHaveAttribute('aria-expanded', 'false')
  expect(detailRow()).toHaveAttribute('data-state', 'closed')
})

// Closed, the detail stays in the table to shrink, but out of the tab order and hidden
// from assistive technologies; open, it is read and reached.
test('a closed detail is out of the tab order and hidden from assistive technologies', async () => {
  render(<HoldWithWeighings />)

  const detail = screen.getByText('12 trucks weighed').closest('tr')
  expect(detail).toHaveAttribute('inert')
  expect(detail).toHaveAttribute('aria-hidden', 'true')
  await userEvent.click(screen.getByRole('button', { name: 'Weighings of Hold 1' }))
  expect(detail).not.toHaveAttribute('inert')
  expect(detail).not.toHaveAttribute('aria-hidden')
})

// A row cannot animate its height: a grid in its cell grows from 0fr to 1fr, in the 200ms
// of a dialog, with the easing of every transition of the package; at once if the user
// asks for reduced motion.
test('the detail grows and shrinks like an accordion, at once if motion is reduced', () => {
  render(<HoldWithWeighings />)

  const content = screen.getByText('12 trucks weighed')
  const clip = content.parentElement
  const grid = clip?.parentElement
  expect(clip).toHaveClass('min-h-0', 'overflow-hidden')
  expect(grid).toHaveClass(
    'grid',
    'grid-rows-[0fr]',
    'group-data-[state=open]/detail-row:grid-rows-[1fr]',
    'transition-[grid-template-rows]',
    'duration-200',
    'motion-reduce:transition-none',
  )
  expect(grid?.parentElement).toHaveClass('p-0')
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
    '[&>svg]:duration-200',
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
  expect(button).toHaveClass('size-6', 'focus-visible:ring-focus', 'focus-visible:ring-ring')
  // The row it sits in is muted when open or hovered, the fill of a hovered ghost button:
  // a hovered expand button darkens to border, as a hovered secondary button does.
  expect(button).toHaveClass('hover:bg-border')
  // A selected row is filled with border itself: there, the hovered button takes secondary.
  expect(button).toHaveClass('in-data-[state=selected]:hover:bg-secondary')
  expect(button).not.toHaveClass('hover:bg-accent')
  expect(button).not.toHaveClass('size-control')
})

// The detail belongs to its row: it shares the fill of the open row, with no line between
// them, does not tint on hover as a row of its own, and wraps its text. Its fill and its
// line are drawn inside the part that shrinks: closed, nothing of them shows.
test('the detail row joins the open row above it and does not tint on hover', async () => {
  render(<HoldWithWeighings />)

  await userEvent.click(screen.getByRole('button', { name: 'Weighings of Hold 1' }))
  const row = screen.getByRole('row', { name: /Hold 1/ })
  expect(row).toHaveClass('has-aria-expanded:bg-muted', 'has-aria-expanded:border-b-0')
  const content = screen.getByText('12 trucks weighed')
  expect(content).toHaveClass('border-b', 'bg-muted', 'px-2', 'py-cell', 'whitespace-normal')
  const detail = content.closest('tr')
  expect(detail?.className).not.toMatch(/(^|\s)(hover:|border|bg-)/)
})
