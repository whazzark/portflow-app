import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'

import { Checkbox } from '@portflow/design-system/atoms/checkbox'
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
// fill, border, so that it stands apart from a hovered one. Secondary text keeps 4.5:1 on
// border in each theme, which it does not on secondary in the dark theme.
test('an open row tints as a hovered one, a selected row takes the border fill', () => {
  render(<HoldsTable />)

  const row = screen.getByRole('row', { name: 'Hold 1 4,210 t' })
  expect(row).toHaveClass('has-aria-expanded:bg-muted', 'data-[state=selected]:bg-border')
  expect(row).not.toHaveClass('has-aria-expanded:bg-muted/50', 'data-[state=selected]:bg-muted')
  expect(row).not.toHaveClass('data-[state=selected]:bg-secondary')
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

/** The table is `width` pixels wide, in a container `room` pixels wide. */
function layOut(width: number, room: number) {
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(width)
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(room)
}

/** Scrolls the container of the table by `amount` pixels. */
function scrollBy(container: HTMLElement, amount: number) {
  Object.defineProperty(container, 'scrollLeft', { configurable: true, value: amount })
  fireEvent.scroll(container)
}

afterEach(() => vi.restoreAllMocks())

// A table that fits is not a stop of the keyboard: nothing to scroll.
test('a table that fits is neither a region nor a stop of the keyboard', async () => {
  layOut(400, 400)
  const { container } = render(<HoldsTable />)

  expect(screen.queryByRole('region')).not.toBeInTheDocument()
  const scroller = container.querySelector('[data-slot=table-container]')
  expect(scroller).not.toHaveAttribute('tabindex')
  expect(scroller).not.toHaveAttribute('data-fade-start')
  expect(scroller).not.toHaveAttribute('data-fade-end')
  await userEvent.tab()
  expect(document.body).toHaveFocus()
})

// Wider than its room, the table scrolls inside its container: the keyboard reaches the
// container, named by the caption, to scroll it with the arrows (WCAG 2.1.1).
test('a table wider than its room is a region named by its caption, reached by Tab', async () => {
  layOut(800, 400)
  render(<HoldsTable />)

  const region = screen.getByRole('region', { name: 'Holds' })
  expect(within(region).getByRole('table', { name: 'Holds' })).toBeVisible()
  await userEvent.tab()
  expect(region).toHaveFocus()
})

test('a table with no caption takes its region name from its own label', () => {
  layOut(800, 400)
  render(
    <Table aria-label="Holds">
      <TableBody>
        <TableRow>
          <TableCell>Hold 1</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  )

  expect(screen.getByRole('region', { name: 'Holds' })).toBeVisible()
})

test('the region of a table that scrolls shows the focus ring of a control', () => {
  layOut(800, 400)
  render(<HoldsTable />)

  const region = screen.getByRole('region', { name: 'Holds' })
  expect(region).toHaveClass(
    'outline-none',
    'focus-visible:outline-hidden',
    'focus-visible:ring-focus',
    'focus-visible:ring-ring',
  )
})

// The edge where columns are hidden fades, so that the table reads as cut, not complete.
test('a table that scrolls fades the edge where columns are hidden', () => {
  layOut(800, 400)
  render(<HoldsTable />)

  const region = screen.getByRole('region', { name: 'Holds' })
  expect(region).not.toHaveAttribute('data-fade-start')
  expect(region).toHaveAttribute('data-fade-end')
  scrollBy(region, 200)
  expect(region).toHaveAttribute('data-fade-start')
  expect(region).toHaveAttribute('data-fade-end')
  scrollBy(region, 400)
  expect(region).toHaveAttribute('data-fade-start')
  expect(region).not.toHaveAttribute('data-fade-end')
})

// A screen may run where `ResizeObserver` does not exist (the jsdom of a test of the web
// app): the table still renders, measures itself and follows its scroll.
test('a table renders and follows its scroll without ResizeObserver', () => {
  vi.stubGlobal('ResizeObserver', undefined)
  layOut(800, 400)
  render(<HoldsTable />)

  const region = screen.getByRole('region', { name: 'Holds' })
  expect(region).toHaveAttribute('data-fade-end')
  scrollBy(region, 400)
  expect(region).not.toHaveAttribute('data-fade-end')
  vi.unstubAllGlobals()
})

// The browser scrolls a focused checkbox flush with the edge of the scrolling container:
// a scroll margin keeps its whole focus ring in view, as the sort buttons do.
test('a checkbox in a head cell and in a body cell keeps a scroll margin for its focus ring', () => {
  render(
    <Table>
      <TableCaption>Holds</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>
            <Checkbox aria-label="Select all" />
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>
            <Checkbox aria-label="Select Hold 1" />
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  )

  const head = screen.getByRole('columnheader')
  const cell = screen.getByRole('cell')
  expect(head).toHaveClass('[&>[role=checkbox]]:scroll-mx-2')
  expect(cell).toHaveClass('[&>[role=checkbox]]:scroll-mx-2')
})
