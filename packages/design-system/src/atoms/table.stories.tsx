import type { Meta, StoryObj } from '@storybook/react-vite'
import { ChevronDownIcon, ChevronRightIcon } from 'lucide-react'

import { Button } from '@portflow/design-system/atoms/button'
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
  tonnage: string
  selected?: boolean
  expanded?: boolean
}>

const HOLDS: ReadonlyArray<Hold> = [
  { name: 'Hold 1', product: 'Wheat', destination: 'Silo A', tonnage: '4,210 t' },
  { name: 'Hold 2', product: 'Barley', destination: 'Silo B', tonnage: '3,980 t', selected: true },
  { name: 'Hold 3', product: 'Wheat', destination: 'Warehouse 2', tonnage: '4,005 t' },
  {
    name: 'Hold 4',
    product: 'Rapeseed',
    destination: 'Silo A',
    tonnage: '1,118 t',
    expanded: true,
  },
]

type HoldRowProps = Readonly<{ hold: Hold }>

/** One hold: a box that selects it, its name as the header of the row, and a disclosure. */
function HoldRow({ hold }: HoldRowProps) {
  const Chevron = hold.expanded ? ChevronDownIcon : ChevronRightIcon

  return (
    <TableRow data-state={hold.selected ? 'selected' : undefined}>
      <TableCell>
        <Checkbox defaultChecked={hold.selected} aria-label={`Select ${hold.name}`} />
      </TableCell>
      <TableHead scope="row">{hold.name}</TableHead>
      <TableCell>{hold.product}</TableCell>
      <TableCell>{hold.destination}</TableCell>
      <TableCell className="text-right">{hold.tonnage}</TableCell>
      <TableCell className="w-0">
        <Button
          variant="ghost"
          size="icon"
          className="size-6 align-middle"
          aria-expanded={hold.expanded ?? false}
          aria-label={`Weighings of ${hold.name}`}
        >
          <Chevron aria-hidden />
        </Button>
      </TableCell>
    </TableRow>
  )
}

/**
 * Every part and state: a caption, a header row with a box that selects every row, rows
 * with a header of their own, a column of quantities aligned right, a selected row, a row
 * whose disclosure is open, and a total.
 */
function AllStates() {
  return (
    <Table>
      <TableCaption>Holds of the vessel</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>
            <Checkbox aria-label="Select every hold" />
          </TableHead>
          <TableHead>Hold</TableHead>
          <TableHead>Product</TableHead>
          <TableHead>Destination</TableHead>
          <TableHead className="text-right">Tonnage</TableHead>
          <TableHead>
            <span className="sr-only">Weighings</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {HOLDS.map((hold) => (
          <HoldRow key={hold.name} hold={hold} />
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell />
          <TableHead scope="row">Total</TableHead>
          <TableCell />
          <TableCell />
          <TableCell className="text-right">13,313 t</TableCell>
          <TableCell />
        </TableRow>
      </TableFooter>
    </Table>
  )
}

/**
 * Every part and state of the table in each theme, on the page and on a surface. Its
 * caption sits above it, at its start. Hover a row of the body to tint it in muted, as the
 * row whose disclosure is open is; the selected row takes the secondary fill, hovered or
 * not. The header and the total do not tint. Narrower than its columns (the last table, or
 * any at a phone width), the table scrolls inside itself, never the page: the edge where
 * columns are hidden fades, and Tab reaches the table, named by its caption, to scroll it
 * with the arrows.
 */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <AllStates />
      <ThemeMatrixSurface>
        <AllStates />
      </ThemeMatrixSurface>
      <div className="max-w-64">
        <AllStates />
      </div>
    </ThemeMatrix>
  ),
}
