import type { Meta, StoryObj } from '@storybook/react-vite'
import { Fragment, useState } from 'react'

import { Table, TableCaption, TableCell, TableHead } from '@portflow/design-system/atoms/table'
import {
  createDataTableColumnHelper,
  type ExpandedState,
  type RowSelectionState,
  type SortingState,
  useDataTable,
} from '@portflow/design-system/molecules/data-table/use-data-table'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

// The rows and the labels are placeholders: the columns, the data and every label of a
// screen, the names of its boxes and buttons included, come from its approved mock-up.
type Sample = Readonly<{
  id: string
  name: string
  category: string
  location: string
  quantity: number
}>

const SAMPLES: Sample[] = [
  { id: 's1', name: 'Sample 1', category: 'Category A', location: 'Location 1', quantity: 4210 },
  { id: 's2', name: 'Sample 2', category: 'Category B', location: 'Location 2', quantity: 3980 },
  { id: 's3', name: 'Sample 3', category: 'Category A', location: 'Location 3', quantity: 4005 },
  { id: 's4', name: 'Sample 4', category: 'Category C', location: 'Location 1', quantity: 1118 },
]

const NUMBER = new Intl.NumberFormat('en-GB')

const column = createDataTableColumnHelper<Sample>()

const COLUMNS = column.columns([
  column.display({
    id: 'select',
    header: ({ header }) => (
      <TableHead className="w-0">
        <header.SelectAllCheckbox aria-label="Select every row" />
      </TableHead>
    ),
    cell: ({ cell, row }) => (
      <TableCell className="w-0">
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
  column.accessor('category', {
    header: ({ header }) => (
      <header.SortHead>
        <header.SortButton>Category</header.SortButton>
      </header.SortHead>
    ),
    cell: ({ getValue }) => <TableCell>{getValue()}</TableCell>,
  }),
  // A column the user does not sort: a plain header.
  column.accessor('location', {
    enableSorting: false,
    header: () => <TableHead>Location</TableHead>,
    cell: ({ getValue }) => <TableCell>{getValue()}</TableCell>,
  }),
  column.accessor('quantity', {
    header: ({ header }) => (
      <header.SortHead className="text-right">
        <header.SortButton>Quantity</header.SortButton>
      </header.SortHead>
    ),
    cell: ({ getValue }) => (
      <TableCell className="text-right">{NUMBER.format(getValue())}</TableCell>
    ),
  }),
  column.display({
    id: 'detail',
    header: () => (
      <TableHead>
        <span className="sr-only">Detail</span>
      </TableHead>
    ),
    cell: ({ cell, row }) => (
      <TableCell className="w-0">
        <cell.ExpandButton aria-label={`Detail of ${row.original.name}`} />
      </TableCell>
    ),
  }),
])

type SampleTableProps = Readonly<{
  data?: Sample[]
  caption?: string
  initialSorting?: SortingState
  initialSelection?: RowSelectionState
  initialExpanded?: ExpandedState
  sorting?: SortingState
  onSortingChange?: (sorting: SortingState) => void
  manualSorting?: boolean
}>

/** A table of samples: what a screen assembles from the data table molecule. */
function SampleTable({
  data = SAMPLES,
  caption = 'Placeholder caption',
  initialSorting = [],
  initialSelection = {},
  initialExpanded = {},
  sorting,
  onSortingChange,
  manualSorting,
}: SampleTableProps) {
  const table = useDataTable({
    data,
    columns: COLUMNS,
    getRowId: (sample) => sample.id,
    initialState: {
      sorting: initialSorting,
      rowSelection: initialSelection,
      expanded: initialExpanded,
    },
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
      <Table>
        <TableCaption>{caption}</TableCaption>
        <table.Header />
        <table.Body>
          {table.getRowModel().rows.map((row) => (
            <Fragment key={row.id}>
              <table.Row row={row} />
              <table.DetailRow row={row}>
                Placeholder detail of {row.original.name}, given by the screen.
              </table.DetailRow>
            </Fragment>
          ))}
        </table.Body>
      </Table>
    </table.AppTable>
  )
}

const meta = {
  title: 'Molecules/Data table',
  component: SampleTable,
} satisfies Meta<typeof SampleTable>

export default meta
type Story = StoryObj<typeof meta>

/**
 * Every state of the data table in each theme, on the page and on a surface, with
 * placeholder rows and labels.
 *
 * - Sorting: the first table is sorted by quantity, down (the arrow before the label, in
 *   a column aligned right); the second by name, up; the last by nothing, every arrow
 *   unsorted. Location is a column the user does not sort. Click a header, or Tab to it
 *   and press Enter or Space: a column sorts up, then down, then not, and moves `aria-sort` to it.
 * - Selection: in the first table Sample 2 is selected, so the box of the header is
 *   partly checked; in the second every row is, the box checked; in the last none is.
 *   Check a box to select its row (`data-state="selected"`), or the box of the header to
 *   select or clear every row.
 * - Detail: Sample 2 (selected) and Sample 4 are open in the first table, Sample 1 in the
 *   second. Click a chevron, or press Enter or Space on it, to open or close a detail.
 * - Overflow: narrower than its columns (the last table, or any at a phone width), the
 *   table scrolls inside itself and Tab reaches it, named by its caption.
 */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <SampleTable
        caption="Sorted down, one row selected, two open"
        initialSorting={[{ id: 'quantity', desc: true }]}
        initialSelection={{ s2: true }}
        initialExpanded={{ s2: true, s4: true }}
      />
      <ThemeMatrixSurface>
        <SampleTable
          caption="Sorted up, every row selected, one open"
          initialSorting={[{ id: 'name', desc: false }]}
          initialSelection={{ s1: true, s2: true, s3: true, s4: true }}
          initialExpanded={{ s1: true }}
        />
      </ThemeMatrixSurface>
      <div className="max-w-64">
        <SampleTable caption="Unsorted, none selected, narrow" />
      </div>
    </ThemeMatrix>
  ),
}

/** Reads the sort from a query string, `?sort=quantity.desc`, as a screen reads its URL. */
function sortingFromQuery(query: string): SortingState {
  const value = new URLSearchParams(query).get('sort')
  if (value === null) {
    return []
  }
  const [id = '', direction] = value.split('.')

  return [{ id, desc: direction === 'desc' }]
}

function queryFromSorting(sorting: SortingState): string {
  const [first] = sorting

  return first === undefined ? '' : `?sort=${first.id}.${first.desc ? 'desc' : 'asc'}`
}

function UrlSortedTable() {
  const [query, setQuery] = useState('?sort=quantity.desc')

  return (
    <div className="flex flex-col gap-3">
      <p className="text-body text-text-muted">
        URL: <code>{query === '' ? '(no sort)' : query}</code>
      </p>
      <SampleTable
        caption="Sort kept in the URL"
        sorting={sortingFromQuery(query)}
        onSortingChange={(sorting) => setQuery(queryFromSorting(sorting))}
      />
    </div>
  )
}

/**
 * The screen owns the sort and keeps it in the URL: the table shows the order the URL
 * gives and asks the screen to change it. Sort a column: the query string above follows.
 */
export const SortingInTheUrl: Story = {
  render: () => <UrlSortedTable />,
}

/** What an API sorting by a key would return: the story stands in for the server. */
function sortedByServer(sorting: SortingState): Sample[] {
  const [first] = sorting
  if (first === undefined) {
    return SAMPLES
  }
  const key = first.id as keyof Sample
  const direction = first.desc ? -1 : 1

  return SAMPLES.toSorted((a, b) => {
    const left = a[key]
    const right = b[key]

    return (
      (typeof left === 'number' && typeof right === 'number'
        ? left - right
        : String(left).localeCompare(String(right))) * direction
    )
  })
}

function ServerSortedTable() {
  const [sorting, setSorting] = useState<SortingState>([])
  const [rows, setRows] = useState(SAMPLES)

  function handleSortingChange(next: SortingState) {
    setSorting(next)
    // The screen asks the API for the rows in that order; here, at once.
    setRows(sortedByServer(next))
  }

  return (
    <SampleTable
      caption="Sorted by the API"
      data={rows}
      sorting={sorting}
      onSortingChange={handleSortingChange}
      manualSorting
    />
  )
}

/**
 * Manual mode, for a list the API sorts (ADR 0023): the headers say the order the screen
 * asked for, and the rows show in the order the API returned them, never sorted again by
 * the table.
 */
export const SortedByTheApi: Story = {
  render: () => <ServerSortedTable />,
}
