import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'

import { Table, TableHeader, TableRow } from '@portflow/design-system/atoms/table'
import {
  type TableSort,
  TableSortButton,
  TableSortHead,
} from '@portflow/design-system/atoms/table-sort'

type TonnageHeaderProps = Readonly<{ sort: TableSort; onSort?: () => void; numeric?: boolean }>

/** A header row whose one column, Tonnage, sorts the table. */
function TonnageHeader({ sort, onSort, numeric }: TonnageHeaderProps) {
  return (
    <Table aria-label="Holds">
      <TableHeader>
        <TableRow>
          <TableSortHead sort={sort} className={numeric ? 'text-right' : undefined}>
            <TableSortButton onClick={onSort}>Tonnage</TableSortButton>
          </TableSortHead>
        </TableRow>
      </TableHeader>
    </Table>
  )
}

test('a column sorted up or down says so on its header', () => {
  const { rerender } = render(<TonnageHeader sort="ascending" />)
  expect(screen.getByRole('columnheader', { name: 'Tonnage' })).toHaveAttribute(
    'aria-sort',
    'ascending',
  )

  rerender(<TonnageHeader sort="descending" />)
  expect(screen.getByRole('columnheader', { name: 'Tonnage' })).toHaveAttribute(
    'aria-sort',
    'descending',
  )
})

// aria-sort goes on one column at a time: an unsorted header has none.
test('a column that is not sorted has no aria-sort', () => {
  render(<TonnageHeader sort="none" />)

  expect(screen.getByRole('columnheader', { name: 'Tonnage' })).not.toHaveAttribute('aria-sort')
})

test('the button of a sortable header is named by its label and sorts with the keyboard', async () => {
  const onSort = vi.fn<() => void>()
  render(<TonnageHeader sort="none" onSort={onSort} />)

  const button = screen.getByRole('button', { name: 'Tonnage' })
  expect(button).toHaveAttribute('type', 'button')
  await userEvent.tab()
  expect(button).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await userEvent.keyboard(' ')
  expect(onSort).toHaveBeenCalledTimes(2)
})

// The icon shows the order; it is hidden from assistive technologies, which read aria-sort.
/** The icon of the Tonnage sort button. */
function sortIcon() {
  return screen.getByRole('button', { name: 'Tonnage' }).querySelector('svg')
}

test('the icon of a sortable header shows its order', () => {
  const { rerender } = render(<TonnageHeader sort="none" />)
  expect(sortIcon()).toHaveClass('lucide-arrow-up-down', 'text-text-muted')
  expect(sortIcon()).toHaveAttribute('aria-hidden', 'true')

  rerender(<TonnageHeader sort="ascending" />)
  expect(sortIcon()).toHaveClass('lucide-arrow-up')
  expect(sortIcon()).not.toHaveClass('text-text-muted')

  rerender(<TonnageHeader sort="descending" />)
  expect(sortIcon()).toHaveClass('lucide-arrow-down')
})

// In a column aligned right (quantities), the label ends at the edge of the numbers: the
// icon goes before it.
test('in a column aligned right, the icon of a sortable header comes before its label', () => {
  render(<TonnageHeader sort="ascending" numeric />)

  expect(screen.getByRole('button', { name: 'Tonnage' })).toHaveClass(
    'in-[.text-right]:flex-row-reverse',
  )
})

test('the button of a sortable header takes the type, hover and focus ring of a control', () => {
  render(<TonnageHeader sort="none" />)

  const button = screen.getByRole('button', { name: 'Tonnage' })
  expect(button).toHaveClass(
    'text-label',
    'rounded-item',
    'outline-none',
    'focus-visible:outline-hidden',
    'focus-visible:ring-focus',
    'focus-visible:ring-ring',
  )
})

// On the baseline, the 24px button made the header row 38px, not the height of a control.
test('the button of a sortable header keeps the header row as tall as a control', () => {
  render(<TonnageHeader sort="none" />)

  expect(screen.getByRole('button', { name: 'Tonnage' })).toHaveClass('h-6', 'align-middle')
})

// Scrolled into view by the focus in a table that overflows, a button in a middle column
// stops at the edge of the container, which cut its ring: it keeps 8px clear of the edge.
test('the button of a sortable header keeps its ring clear of the edge when scrolled to', () => {
  render(<TonnageHeader sort="none" />)

  expect(screen.getByRole('button', { name: 'Tonnage' })).toHaveClass('scroll-mx-2')
})

test('the label and the icon of a sort button stand 6px apart', () => {
  render(<TonnageHeader sort="ascending" />)

  const button = screen.getByRole('button', { name: 'Tonnage' })
  expect(button).toHaveClass('gap-1.5')
  expect(button).not.toHaveClass('gap-1')
})

// One step below the 16px of an icon in a control: the 14px of the check of a checkbox.
test('the icon of a sort button is 14px', () => {
  render(<TonnageHeader sort="ascending" />)

  const icon = screen.getByRole('button', { name: 'Tonnage' }).querySelector('svg')
  expect(icon).toHaveClass('size-3.5')
  expect(icon).not.toHaveClass('size-4')
})

// The whole header stays the target, but only its icon answers the hover: a muted box
// around it, the unsorted arrows darkening from text-muted to text.
test('only the icon of a sort button answers the hover', () => {
  const { rerender } = render(<TonnageHeader sort="none" />)

  const button = screen.getByRole('button', { name: 'Tonnage' })
  expect(button).toHaveClass('group/sort')
  expect(button.className).not.toMatch(/(^|\s)hover:/)
  const box = button.querySelector('[data-slot=table-sort-icon]')
  expect(box).toHaveClass('rounded-item', 'group-hover/sort:bg-muted')
  expect(box?.querySelector('svg')).toHaveClass('text-text-muted', 'group-hover/sort:text-text')

  rerender(<TonnageHeader sort="ascending" />)
  expect(box?.querySelector('svg')).not.toHaveClass('text-text-muted')
})
