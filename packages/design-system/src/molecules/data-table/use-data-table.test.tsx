import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Fragment, useState } from 'react'
import { expect, test, vi } from 'vitest'

import { Table, TableCell, TableHead } from '@portflow/design-system/atoms/table'
import {
  createDataTableColumnHelper,
  type SortingState,
  useDataTable,
} from '@portflow/design-system/molecules/data-table/use-data-table'

// A table of the tests: its rows and labels are invented, not those of the product.
type Item = Readonly<{ id: string; name: string; quantity: number }>

const ITEMS: ReadonlyArray<Item> = [
  { id: 'b', name: 'Beta', quantity: 20 },
  { id: 'a', name: 'Alpha', quantity: 30 },
  { id: 'c', name: 'Gamma', quantity: 10 },
]

const column = createDataTableColumnHelper<Item>()

const COLUMNS = column.columns([
  column.display({
    id: 'select',
    header: ({ header }) => (
      <TableHead>
        <header.SelectAllCheckbox aria-label="Select every item" />
      </TableHead>
    ),
    cell: ({ cell, row }) => (
      <TableCell>
        <cell.SelectRowCheckbox aria-label={`Select ${row.original.name}`} />
      </TableCell>
    ),
  }),
  column.accessor('name', {
    header: ({ header }) => (
      <header.SortHead>
        <header.SortButton>Name</header.SortButton>
      </header.SortHead>
    ),
    cell: ({ getValue }) => <TableHead scope="row">{getValue()}</TableHead>,
  }),
  column.accessor('quantity', {
    header: ({ header }) => (
      <header.SortHead className="text-right">
        <header.SortButton>Quantity</header.SortButton>
      </header.SortHead>
    ),
    cell: ({ getValue }) => <TableCell className="text-right">{getValue()}</TableCell>,
  }),
  column.display({
    id: 'detail',
    header: () => (
      <TableHead>
        <span className="sr-only">Detail</span>
      </TableHead>
    ),
    cell: ({ cell, row }) => (
      <TableCell>
        <cell.ExpandButton aria-label={`Detail of ${row.original.name}`} />
      </TableCell>
    ),
  }),
])

type ItemTableProps = Readonly<{
  data?: ReadonlyArray<Item>
  sorting?: SortingState
  onSortingChange?: (sorting: SortingState) => void
  manualSorting?: boolean
}>

/** A table of items: sortable by name and quantity, each row selectable and with a detail. */
function ItemTable({ data = ITEMS, sorting, onSortingChange, manualSorting }: ItemTableProps) {
  const table = useDataTable({
    data,
    columns: COLUMNS,
    getRowId: (item) => item.id,
    manualSorting,
    ...(sorting === undefined
      ? {}
      : {
          state: { sorting },
          onSortingChange: (updater) => {
            onSortingChange?.(typeof updater === 'function' ? updater(sorting) : updater)
          },
        }),
  })

  return (
    <table.AppTable>
      <Table aria-label="Items">
        <table.Header />
        <table.Body>
          {table.getRowModel().rows.map((row) => (
            <Fragment key={row.id}>
              <table.Row row={row} />
              <table.DetailRow row={row}>Detail of {row.original.name}</table.DetailRow>
            </Fragment>
          ))}
        </table.Body>
      </Table>
    </table.AppTable>
  )
}

/** The names of the rows, in the order they show. */
function rowNames(): string[] {
  return screen.getAllByRole('rowheader').map((cell) => cell.textContent ?? '')
}

function nameHeader() {
  return screen.getByRole('columnheader', { name: 'Name' })
}

function quantityHeader() {
  return screen.getByRole('columnheader', { name: 'Quantity' })
}

test('the headers and cells are those the screen gives, in a table with its roles', () => {
  render(<ItemTable />)

  const table = screen.getByRole('table', { name: 'Items' })
  expect(within(table).getAllByRole('columnheader')).toHaveLength(4)
  expect(rowNames()).toEqual(['Beta', 'Alpha', 'Gamma'])
  expect(screen.getByRole('cell', { name: '30' })).toHaveClass('text-right')
})

test('a sortable column sorts up, then down, then not, and only that column says how', async () => {
  const user = userEvent.setup()
  render(<ItemTable />)
  expect(nameHeader()).not.toHaveAttribute('aria-sort')
  expect(quantityHeader()).not.toHaveAttribute('aria-sort')

  await user.click(screen.getByRole('button', { name: 'Quantity' }))
  expect(quantityHeader()).toHaveAttribute('aria-sort', 'ascending')
  expect(rowNames()).toEqual(['Gamma', 'Beta', 'Alpha'])

  await user.click(screen.getByRole('button', { name: 'Quantity' }))
  expect(quantityHeader()).toHaveAttribute('aria-sort', 'descending')
  expect(rowNames()).toEqual(['Alpha', 'Beta', 'Gamma'])

  // A third click unsorts the column: the rows come back in the order of the data.
  await user.click(screen.getByRole('button', { name: 'Quantity' }))
  expect(quantityHeader()).not.toHaveAttribute('aria-sort')
  expect(rowNames()).toEqual(['Beta', 'Alpha', 'Gamma'])

  // Sorting by another column moves aria-sort to it, up first.
  await user.click(screen.getByRole('button', { name: 'Name' }))
  expect(nameHeader()).toHaveAttribute('aria-sort', 'ascending')
  expect(quantityHeader()).not.toHaveAttribute('aria-sort')
  expect(rowNames()).toEqual(['Alpha', 'Beta', 'Gamma'])
})

test('a column sorts with the keyboard, Enter or Space on its button', async () => {
  const user = userEvent.setup()
  render(<ItemTable />)

  screen.getByRole('button', { name: 'Name' }).focus()
  await user.keyboard('{Enter}')
  expect(nameHeader()).toHaveAttribute('aria-sort', 'ascending')
  await user.keyboard(' ')
  expect(nameHeader()).toHaveAttribute('aria-sort', 'descending')
  expect(rowNames()).toEqual(['Gamma', 'Beta', 'Alpha'])
})

test('a sort controlled by the screen shows its order and asks the screen to change it', async () => {
  const user = userEvent.setup()
  const onSortingChange = vi.fn<(sorting: SortingState) => void>()
  const { rerender } = render(
    <ItemTable sorting={[{ id: 'quantity', desc: true }]} onSortingChange={onSortingChange} />,
  )
  expect(quantityHeader()).toHaveAttribute('aria-sort', 'descending')
  expect(rowNames()).toEqual(['Alpha', 'Beta', 'Gamma'])

  await user.click(screen.getByRole('button', { name: 'Name' }))
  expect(onSortingChange).toHaveBeenCalledWith([{ id: 'name', desc: false }])
  // The screen has not changed its state yet (the URL): the order stays.
  expect(quantityHeader()).toHaveAttribute('aria-sort', 'descending')

  rerender(<ItemTable sorting={[{ id: 'name', desc: false }]} onSortingChange={onSortingChange} />)
  expect(nameHeader()).toHaveAttribute('aria-sort', 'ascending')
  expect(quantityHeader()).not.toHaveAttribute('aria-sort')
  expect(rowNames()).toEqual(['Alpha', 'Beta', 'Gamma'])
})

// In manual mode the API sorts: the table says the order it asked for and shows the rows
// in the order it was given.
function ServerSorted() {
  const [sorting, setSorting] = useState<SortingState>([])

  return <ItemTable sorting={sorting} onSortingChange={setSorting} manualSorting />
}

test('in manual mode the rows keep the order of the data while the headers say the sort', async () => {
  const user = userEvent.setup()
  render(<ServerSorted />)

  await user.click(screen.getByRole('button', { name: 'Quantity' }))

  expect(quantityHeader()).toHaveAttribute('aria-sort', 'ascending')
  expect(rowNames()).toEqual(['Beta', 'Alpha', 'Gamma'])
})

test('the expand button opens and closes the detail of its row, with the keyboard', async () => {
  const user = userEvent.setup()
  render(<ItemTable />)

  const button = screen.getByRole('button', { name: 'Detail of Alpha' })
  const detail = screen.getByText('Detail of Alpha').closest('tr')
  expect(button).toHaveAttribute('aria-expanded', 'false')
  expect(detail).toHaveAttribute('id', button.getAttribute('aria-controls'))
  expect(detail).toHaveAttribute('data-state', 'closed')

  button.focus()
  await user.keyboard('{Enter}')
  expect(button).toHaveAttribute('aria-expanded', 'true')
  expect(detail).toHaveAttribute('data-state', 'open')
  // The other rows stay closed.
  expect(screen.getByRole('button', { name: 'Detail of Beta' })).toHaveAttribute(
    'aria-expanded',
    'false',
  )

  await user.keyboard(' ')
  expect(button).toHaveAttribute('aria-expanded', 'false')
  expect(detail).toHaveAttribute('data-state', 'closed')
})

test('each detail is controlled by its own button, whatever the order of the rows', async () => {
  const user = userEvent.setup()
  render(<ItemTable />)

  await user.click(screen.getByRole('button', { name: 'Quantity' }))
  const ids = ITEMS.map(({ name }) => {
    const button = screen.getByRole('button', { name: `Detail of ${name}` })
    const detail = screen.getByText(`Detail of ${name}`).closest('tr')
    expect(detail).toHaveAttribute('id', button.getAttribute('aria-controls'))

    return detail?.id
  })
  expect(new Set(ids).size).toBe(ITEMS.length)
})

test('the detail spans every column', () => {
  render(<ItemTable />)

  expect(screen.getByText('Detail of Alpha').closest('td')).toHaveAttribute('colspan', '4')
})

test('a checkbox selects its row, which says so', async () => {
  const user = userEvent.setup()
  render(<ItemTable />)

  const box = screen.getByRole('checkbox', { name: 'Select Alpha' })
  const row = box.closest('tr')
  expect(box).not.toBeChecked()
  expect(row).not.toHaveAttribute('data-state')

  await user.click(box)
  expect(box).toBeChecked()
  expect(row).toHaveAttribute('data-state', 'selected')

  box.focus()
  await user.keyboard(' ')
  expect(box).not.toBeChecked()
  expect(row).not.toHaveAttribute('data-state')
})

test('the header checkbox shows a partial selection and selects or clears every row', async () => {
  const user = userEvent.setup()
  render(<ItemTable />)
  const all = screen.getByRole('checkbox', { name: 'Select every item' })
  expect(all).not.toBeChecked()

  await user.click(screen.getByRole('checkbox', { name: 'Select Beta' }))
  expect(all).toBePartiallyChecked()

  await user.click(all)
  expect(all).toBeChecked()
  for (const { name } of ITEMS) {
    expect(screen.getByRole('checkbox', { name: `Select ${name}` })).toBeChecked()
  }

  all.focus()
  await user.keyboard(' ')
  expect(all).not.toBeChecked()
  for (const { name } of ITEMS) {
    expect(screen.getByRole('checkbox', { name: `Select ${name}` })).not.toBeChecked()
  }
})

test('selecting every row one by one checks the header checkbox', async () => {
  const user = userEvent.setup()
  render(<ItemTable />)

  for (const { name } of ITEMS) {
    await user.click(screen.getByRole('checkbox', { name: `Select ${name}` }))
  }

  expect(screen.getByRole('checkbox', { name: 'Select every item' })).toBeChecked()
})

test('a selection follows its row when the table is sorted', async () => {
  const user = userEvent.setup()
  render(<ItemTable />)

  await user.click(screen.getByRole('checkbox', { name: 'Select Gamma' }))
  await user.click(screen.getByRole('button', { name: 'Name' }))
  await user.click(screen.getByRole('button', { name: 'Name' }))

  expect(screen.getByRole('checkbox', { name: 'Select Gamma' })).toBeChecked()
  expect(screen.getByRole('checkbox', { name: 'Select Gamma' }).closest('tr')).toHaveAttribute(
    'data-state',
    'selected',
  )
})

/** A list the API sorts by name, whatever column is asked. */
function ResortedByServer() {
  const [sorting, setSorting] = useState<SortingState>([])
  const [rows, setRows] = useState(ITEMS)

  return (
    <ItemTable
      data={rows}
      sorting={sorting}
      onSortingChange={(next) => {
        setSorting(next)
        setRows(ITEMS.toSorted((a, b) => a.name.localeCompare(b.name)))
      }}
      manualSorting
    />
  )
}

// Sorting is the same action wherever the rows are sorted: an open detail and a selection
// stay, even when the API returns the rows again in a new order.
test('in manual mode an open detail and a selection stay when the API returns the rows sorted', async () => {
  const user = userEvent.setup()
  render(<ResortedByServer />)

  await user.click(screen.getByRole('button', { name: 'Detail of Gamma' }))
  await user.click(screen.getByRole('checkbox', { name: 'Select Gamma' }))
  await user.click(screen.getByRole('button', { name: 'Name' }))

  expect(rowNames()).toEqual(['Alpha', 'Beta', 'Gamma'])
  expect(screen.getByRole('button', { name: 'Detail of Gamma' })).toHaveAttribute(
    'aria-expanded',
    'true',
  )
  expect(screen.getByRole('checkbox', { name: 'Select Gamma' })).toBeChecked()
})
