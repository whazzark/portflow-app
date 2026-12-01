import type { Meta, StoryObj } from '@storybook/react-vite'
import { useId, useState } from 'react'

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
import {
  TableDetailCell,
  TableDetailRow,
  TableExpandButton,
} from '@portflow/design-system/atoms/table-expand'
import {
  type TableSort,
  TableSortButton,
  TableSortHead,
} from '@portflow/design-system/atoms/table-sort'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Table',
  component: Table,
} satisfies Meta<typeof Table>

export default meta
type Story = StoryObj<typeof meta>

type Hold = Readonly<{
  name: string
  product: string
  destination: string
  tonnage: number
  trucks: number
  selected?: boolean
  open?: boolean
}>

const HOLDS: ReadonlyArray<Hold> = [
  { name: 'Hold 1', product: 'Wheat', destination: 'Silo A', tonnage: 4210, trucks: 14 },
  {
    name: 'Hold 2',
    product: 'Barley',
    destination: 'Silo B',
    tonnage: 3980,
    trucks: 13,
    selected: true,
    open: true,
  },
  { name: 'Hold 3', product: 'Wheat', destination: 'Warehouse 2', tonnage: 4005, trucks: 13 },
  {
    name: 'Hold 4',
    product: 'Rapeseed',
    destination: 'Silo A',
    tonnage: 1118,
    trucks: 4,
    open: true,
  },
]

const TONNES = new Intl.NumberFormat('en-GB')

function tonnes(value: number): string {
  return `${TONNES.format(value)} t`
}

type Column = 'name' | 'product' | 'destination' | 'tonnage'

type Order = Readonly<{ column: Column; sort: TableSort }>

/** A click on a column sorts it up, then down; on another column, up again. */
function nextOrder(order: Order, column: Column): Order {
  if (order.column === column && order.sort === 'ascending') {
    return { column, sort: 'descending' }
  }

  return { column, sort: 'ascending' }
}

function sortHolds(holds: ReadonlyArray<Hold>, { column, sort }: Order): ReadonlyArray<Hold> {
  if (sort === 'none') {
    return holds
  }
  const direction = sort === 'ascending' ? 1 : -1

  return holds.toSorted((first, second) => {
    const a = first[column]
    const b = second[column]

    return (
      (typeof a === 'number' && typeof b === 'number'
        ? a - b
        : String(a).localeCompare(String(b))) * direction
    )
  })
}

type HoldRowsProps = Readonly<{ hold: Hold }>

/**
 * One hold: a box that selects it, its name as the header of the row, a disclosure, and
 * the detail it opens below the row.
 */
function HoldRows({ hold }: HoldRowsProps) {
  const [open, setOpen] = useState(hold.open ?? false)
  const detailId = useId()

  return (
    <>
      <TableRow data-state={hold.selected ? 'selected' : undefined}>
        <TableCell>
          <Checkbox defaultChecked={hold.selected} aria-label={`Select ${hold.name}`} />
        </TableCell>
        <TableHead scope="row">{hold.name}</TableHead>
        <TableCell>{hold.product}</TableCell>
        <TableCell>{hold.destination}</TableCell>
        <TableCell className="text-right">{tonnes(hold.tonnage)}</TableCell>
        <TableCell className="w-0">
          <TableExpandButton
            aria-expanded={open}
            aria-controls={detailId}
            aria-label={`Weighings of ${hold.name}`}
            onClick={() => setOpen(!open)}
          />
        </TableCell>
      </TableRow>
      <TableDetailRow id={detailId} open={open}>
        <TableDetailCell colSpan={6}>
          {hold.trucks} trucks weighed for {hold.name}, {tonnes(hold.tonnage)} net in all.
        </TableDetailCell>
      </TableDetailRow>
    </>
  )
}

type AllStatesProps = Readonly<{ initialOrder: Order }>

/**
 * Every part and state: a caption, a header row with a box that selects every row, columns
 * the user sorts (one sorted, the others not), rows with a header of their own, a column of
 * quantities aligned right, a selected row, rows whose detail is open (one of them
 * selected) or closed, and a total.
 */
function AllStates({ initialOrder }: AllStatesProps) {
  const [order, setOrder] = useState(initialOrder)
  const holds = sortHolds(HOLDS, order)

  function sortHead(column: Column, label: string, className?: string) {
    return (
      <TableSortHead sort={order.column === column ? order.sort : 'none'} className={className}>
        <TableSortButton onClick={() => setOrder(nextOrder(order, column))}>
          {label}
        </TableSortButton>
      </TableSortHead>
    )
  }

  return (
    <Table>
      <TableCaption>Holds of the vessel</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>
            <Checkbox aria-label="Select every hold" />
          </TableHead>
          {sortHead('name', 'Hold')}
          {sortHead('product', 'Product')}
          {sortHead('destination', 'Destination')}
          {sortHead('tonnage', 'Tonnage', 'text-right')}
          <TableHead>
            <span className="sr-only">Weighings</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {holds.map((hold) => (
          <HoldRows key={hold.name} hold={hold} />
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell />
          <TableHead scope="row">Total</TableHead>
          <TableCell />
          <TableCell />
          <TableCell className="text-right">
            {tonnes(HOLDS.reduce((sum, hold) => sum + hold.tonnage, 0))}
          </TableCell>
          <TableCell />
        </TableRow>
      </TableFooter>
    </Table>
  )
}

/**
 * Every part and state of the table in each theme, on the page and on a surface. Its
 * caption sits above it, at its start.
 *
 * - Rows: hover a row of the body to tint it in muted; the selected row takes the
 *   secondary fill, hovered or not. The header and the total do not tint.
 * - Sorting: the first two tables are sorted by tonnage, down (the arrow before the label,
 *   in a column aligned right), the last by hold, up; the other headers show the unsorted
 *   arrows. Hover a header: only its icon answers, in a muted box. Click it, or Tab to it
 *   and press Enter or Space, to sort by it.
 * - Detail: Hold 2 (selected) and Hold 4 are open, their detail joined below them. Click a
 *   chevron to open or close a detail: it grows and shrinks in 200ms as the chevron turns,
 *   at once under reduced motion.
 * - Overflow: narrower than its columns (the last table, or any at a phone width), the
 *   table scrolls inside itself, never the page: the edge where columns are hidden fades,
 *   and Tab reaches the table, named by its caption, to scroll it with the arrows.
 */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <AllStates initialOrder={{ column: 'tonnage', sort: 'descending' }} />
      <ThemeMatrixSurface>
        <AllStates initialOrder={{ column: 'tonnage', sort: 'descending' }} />
      </ThemeMatrixSurface>
      <div className="max-w-64">
        <AllStates initialOrder={{ column: 'name', sort: 'ascending' }} />
      </div>
    </ThemeMatrix>
  ),
}
