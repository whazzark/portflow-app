import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  ResponsiveTable,
  ResponsiveTableBody,
  ResponsiveTableCaption,
  ResponsiveTableCell,
  ResponsiveTableHead,
  ResponsiveTableHeader,
  ResponsiveTableRow,
} from '@portflow/design-system/atoms/responsive-table'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Responsive table',
  component: ResponsiveTable,
} satisfies Meta<typeof ResponsiveTable>

export default meta
type Story = StoryObj<typeof meta>

/*
 * Placeholder data and labels, invented to show the component: no screen settles them.
 */

type Column = Readonly<{ name: string; numeric?: boolean }>

/** The first column names the row: it is the header of the row, the title of its card. */
const COLUMNS: ReadonlyArray<Column> = [
  { name: 'Truck' },
  { name: 'Hold' },
  { name: 'Gross', numeric: true },
  { name: 'Tare', numeric: true },
  { name: 'Net', numeric: true },
  { name: 'Recorded at' },
]

type Weighing = Readonly<{
  truck: string
  values: ReadonlyArray<string>
  selected?: boolean
}>

const WEIGHINGS: ReadonlyArray<Weighing> = [
  { truck: 'AB-123-CD', values: ['Hold 1', '41.2 t', '12.8 t', '28.4 t', '08:12'] },
  {
    truck: 'EF-456-GH',
    values: ['Hold 1', '40.7 t', '13.1 t', '27.6 t', '08:31'],
    selected: true,
  },
  // A value longer than its room on a card, and a cell with no value.
  {
    truck: 'IJ-789-KL',
    values: ['Hold 2, forward section, port side, below the hatch', '42.0 t', '', '', '08:47'],
  },
]

/**
 * Every part and state: a caption, the header row, a header for each row, quantities
 * aligned right, a selected row, a long value and an empty cell.
 */
function AllStates() {
  return (
    <ResponsiveTable>
      <ResponsiveTableCaption>Weighings of the day</ResponsiveTableCaption>
      <ResponsiveTableHeader>
        <ResponsiveTableRow>
          {COLUMNS.map((column) => (
            <ResponsiveTableHead
              key={column.name}
              className={column.numeric ? 'text-right' : undefined}
            >
              {column.name}
            </ResponsiveTableHead>
          ))}
        </ResponsiveTableRow>
      </ResponsiveTableHeader>
      <ResponsiveTableBody>
        {WEIGHINGS.map((weighing) => (
          <ResponsiveTableRow
            key={weighing.truck}
            data-state={weighing.selected ? 'selected' : undefined}
          >
            <ResponsiveTableHead scope="row">{weighing.truck}</ResponsiveTableHead>
            {weighing.values.map((value, index) => {
              const column = COLUMNS[index + 1]

              return (
                <ResponsiveTableCell
                  key={column?.name}
                  label={column?.name ?? ''}
                  className={column?.numeric ? 'text-right' : undefined}
                >
                  {value}
                </ResponsiveTableCell>
              )
            })}
          </ResponsiveTableRow>
        ))}
      </ResponsiveTableBody>
    </ResponsiveTable>
  )
}

function Matrix() {
  return (
    <ThemeMatrix>
      <AllStates />
      <ThemeMatrixSurface>
        <AllStates />
      </ThemeMatrixSurface>
    </ThemeMatrix>
  )
}

/**
 * Every part and state in each theme, on the page and on a surface. At 768px and wider it
 * is a table; narrower, each row is a card (the `Cards` story, or the phone viewport).
 *
 * - The caption sits above, at the start, at every width.
 * - The first column is the header of each row; on a card it is its title.
 * - Quantities (Gross, Tare, Net) align right; on a card every value does, after the name
 *   of its column, in the muted label type.
 * - EF-456-GH is selected: the border fill, table or card. Hover a row of the body (or a
 *   card, with a mouse) to tint it in muted.
 * - IJ-789-KL has a long hold, which wraps on a card and stays on one line in the table
 *   (the table then scrolls inside itself), and no tare nor net: its cells stay empty.
 */
export const Variants: Story = {
  render: () => <Matrix />,
}

/**
 * The same states at a phone width: one card per row, on the surface, the header row
 * hidden but still read. A story of its own because the cards follow the width of the
 * window, which the panels of `Variants` cannot narrow.
 */
export const Cards: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: () => <Matrix />,
}
