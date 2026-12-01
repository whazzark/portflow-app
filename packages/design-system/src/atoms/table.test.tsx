import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@portflow/design-system/atoms/table'

/** A table with a header row, a body whose rows have a row header, and a total. */
function HoldsTable() {
  return (
    <Table>
      <TableCaption>Holds</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Hold</TableHead>
          <TableHead className="text-right">Tonnage</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableHead scope="row">Hold 1</TableHead>
          <TableCell className="text-right">4,210 t</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableHead scope="row">Total</TableHead>
          <TableCell className="text-right">4,210 t</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}

test('a table is named by its caption and its rows by their cells', () => {
  render(
    <Table>
      <TableCaption>Holds</TableCaption>
      <TableBody>
        <TableRow>
          <TableHead scope="row">Hold 1</TableHead>
          <TableCell>Open</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  )

  const table = screen.getByRole('table', { name: 'Holds' })
  expect(within(table).getByRole('row', { name: 'Hold 1 Open' })).toBeVisible()
})

test('the headers of a column and of a row are named by their text', () => {
  render(<HoldsTable />)

  const table = screen.getByRole('table', { name: 'Holds' })
  expect(within(table).getByRole('columnheader', { name: 'Tonnage' })).toBeVisible()
  expect(within(table).getByRole('rowheader', { name: 'Hold 1' })).toBeVisible()
})

// Figures of one width line up from row to row in a column of quantities.
test('a table sets its text in the body role, with figures of one width', () => {
  render(<HoldsTable />)

  const table = screen.getByRole('table', { name: 'Holds' })
  expect(table).toHaveClass('text-body', 'tabular-nums')
  expect(table).not.toHaveClass('text-sm')
})

test('a header takes the type of a label, in the colour of text', () => {
  render(<HoldsTable />)

  for (const header of [
    screen.getByRole('columnheader', { name: 'Hold' }),
    screen.getByRole('rowheader', { name: 'Hold 1' }),
  ]) {
    expect(header).toHaveClass('text-label', 'text-text')
    expect(header).not.toHaveClass('font-medium', 'text-foreground')
  }
})

// The header row keeps the height of a control; a row of the body is as tall with a row
// header as without: the padding of a cell, not the height of a control.
test('a row header is as tall as a cell, the header row as a control', () => {
  render(<HoldsTable />)

  const rowHeader = screen.getByRole('rowheader', { name: 'Hold 1' })
  expect(rowHeader).toHaveClass('py-cell', '[thead_&]:h-control')
  expect(rowHeader).not.toHaveClass('h-control')
})

// The header and the total are not rows one points at: only a row of the body tints on hover.
test('only a row of the body tints on hover', () => {
  render(<HoldsTable />)

  for (const row of screen.getAllByRole('row')) {
    expect(row).toHaveClass('in-data-[slot=table-body]:hover:bg-muted')
    expect(row).not.toHaveClass('hover:bg-muted/50', 'in-data-[slot=table-body]:hover:bg-muted/50')
  }
})

// A row whose control is open tints as a hovered row does; a selected row takes another
// fill, secondary, so that it stands apart from a hovered one.
test('an open row tints as a hovered one, a selected row takes the secondary fill', () => {
  render(<HoldsTable />)

  const row = screen.getByRole('row', { name: 'Hold 1 4,210 t' })
  expect(row).toHaveClass('has-aria-expanded:bg-muted', 'data-[state=selected]:bg-secondary')
  expect(row).not.toHaveClass('has-aria-expanded:bg-muted/50', 'data-[state=selected]:bg-muted')
})

test('the total takes the type of a label', () => {
  render(<HoldsTable />)

  const footer = screen.getByRole('rowheader', { name: 'Total' }).closest('tfoot')
  expect(footer).toHaveClass('text-label')
  expect(footer).not.toHaveClass('font-medium')
})

test('the caption takes the type of body text, in the muted colour', () => {
  render(<HoldsTable />)

  const caption = screen.getByText('Holds')
  expect(caption).toHaveClass('text-body', 'text-text-muted')
  expect(caption).not.toHaveClass('text-sm', 'text-muted-foreground')
})

// The caption names the table: it comes before it, at its start, at every width.
test('the caption sits above the table, at its start', () => {
  render(<HoldsTable />)

  expect(screen.getByRole('table', { name: 'Holds' })).toHaveClass('caption-top')
  const caption = screen.getByText('Holds')
  expect(caption).toHaveClass('text-left', 'mb-4')
  expect(caption).not.toHaveClass('mt-4')
})
