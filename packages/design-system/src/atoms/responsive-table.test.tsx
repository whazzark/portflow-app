import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'

import {
  ResponsiveTable,
  ResponsiveTableBody,
  ResponsiveTableCaption,
  ResponsiveTableCell,
  ResponsiveTableHead,
  ResponsiveTableHeader,
  ResponsiveTableRow,
} from '@portflow/design-system/atoms/responsive-table'

/** Two weighings, each named by its truck in a row header, the second selected. */
function WeighingsTable() {
  return (
    <ResponsiveTable>
      <ResponsiveTableCaption>Weighings</ResponsiveTableCaption>
      <ResponsiveTableHeader>
        <ResponsiveTableRow>
          <ResponsiveTableHead>Truck</ResponsiveTableHead>
          <ResponsiveTableHead className="text-right">Net</ResponsiveTableHead>
        </ResponsiveTableRow>
      </ResponsiveTableHeader>
      <ResponsiveTableBody>
        <ResponsiveTableRow>
          <ResponsiveTableHead scope="row">AB-123-CD</ResponsiveTableHead>
          <ResponsiveTableCell label="Net" className="text-right">
            28.4 t
          </ResponsiveTableCell>
        </ResponsiveTableRow>
        <ResponsiveTableRow data-state="selected">
          <ResponsiveTableHead scope="row">EF-456-GH</ResponsiveTableHead>
          <ResponsiveTableCell label="Net" className="text-right">
            27.6 t
          </ResponsiveTableCell>
        </ResponsiveTableRow>
      </ResponsiveTableBody>
    </ResponsiveTable>
  )
}

test('a responsive table is a table, and each cell carries the name of its column', () => {
  render(<WeighingsTable />)

  const table = screen.getByRole('table', { name: 'Weighings' })
  expect(
    within(table)
      .getAllByRole('columnheader')
      .map((head) => head.textContent),
  ).toEqual(['Truck', 'Net'])
  expect(within(table).getByRole('cell', { name: '28.4 t' })).toHaveAttribute('data-label', 'Net')
})

// A card drops the display of a table, and with it the roles some browsers infer: each
// part states its own, and a header of a row stays a row header, not a column header.
test('a header of a row is a row header, one of a column a column header', () => {
  render(<WeighingsTable />)

  const table = screen.getByRole('table', { name: 'Weighings' })
  expect(
    within(table)
      .getAllByRole('rowheader')
      .map((head) => head.textContent),
  ).toEqual(['AB-123-CD', 'EF-456-GH'])
  expect(within(table).getByRole('row', { name: 'AB-123-CD 28.4 t' })).toBeVisible()
})

// A card sits on the page as any card does: the surface fill, the corners of a card.
test('a row becomes a card on the surface, with the corners of a card', () => {
  render(<WeighingsTable />)

  const row = screen.getByRole('row', { name: 'AB-123-CD 28.4 t' })
  expect(row).toHaveClass('max-md:rounded-card', 'max-md:bg-surface', 'max-md:border')
  expect(row).not.toHaveClass('max-md:rounded-lg')
})

// The fill of a selected or hovered row is the table's: it wins over the surface of a card.
test('a selected card keeps the fill of a selected row', () => {
  render(<WeighingsTable />)

  const row = screen.getByRole('row', { name: 'EF-456-GH 27.6 t' })
  expect(row).toHaveClass('data-[state=selected]:bg-border', 'max-md:bg-surface')
})

// The name of the column before a value is a label, in the muted colour.
test('the name of the column on a card takes the type of a label, in the muted colour', () => {
  render(<WeighingsTable />)

  const cell = screen.getByRole('cell', { name: '28.4 t' })
  expect(cell).toHaveClass('max-md:before:text-label', 'max-md:before:text-text-muted')
  expect(cell).not.toHaveClass('max-md:before:font-medium')
})

// A browser reads generated content into the name of the cell: the header of its column
// already names it, so the name drawn on a card has an empty alternative, read once.
test('the name of the column on a card is shown, not read a second time', () => {
  render(<WeighingsTable />)

  const cell = screen.getByRole('cell', { name: '28.4 t' })
  expect(cell).toHaveClass("max-md:before:content-[attr(data-label)_/_'']")
  expect(cell).not.toHaveClass('max-md:before:content-[attr(data-label)]')
})

// A long value wraps under itself, at the end of the card, and never widens the card: the
// name of the column keeps its width.
test('a long value on a card wraps at the end of the card', () => {
  render(<WeighingsTable />)

  const cell = screen.getByRole('cell', { name: '28.4 t' })
  expect(cell).toHaveClass(
    'max-md:whitespace-normal',
    'max-md:wrap-anywhere',
    'max-md:text-right',
    'max-md:before:shrink-0',
  )
})

// The header of a row is the title of its card: it shows no column name, and it starts
// where the names of the columns start.
test('the header of a row is the title of its card', () => {
  render(<WeighingsTable />)

  const rowHeader = screen.getByRole('rowheader', { name: 'AB-123-CD' })
  expect(rowHeader).toHaveClass(
    'text-label',
    'max-md:px-0',
    'max-md:whitespace-normal',
    'max-md:wrap-anywhere',
  )
  expect(rowHeader).not.toHaveAttribute('data-label')
})

// The caption keeps the place and the spacing of the table's at every width: above, at
// the start, 16px above the first row or card. On a card layout it spans the width.
test('the caption keeps the place of the table caption at every width', () => {
  render(<WeighingsTable />)

  const caption = screen.getByText('Weighings')
  expect(caption).toHaveClass('text-left', 'mb-4', 'max-md:block')
  expect(caption).not.toHaveClass('max-md:mb-3', 'max-md:mt-0')
})
