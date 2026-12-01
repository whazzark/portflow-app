import { createTableHook } from '@tanstack/react-table'

import { DataTableBody } from './body'
import { cellContext, headerContext, tableContext } from './contexts'
import { DataTableDetailRow } from './detail-row'
import { ExpandButton } from './expand-button'
import { dataTableFeatures } from './features'
import { DataTableHeader } from './header'
import { DataTableRow } from './row'
import { SelectAllCheckbox, SelectRowCheckbox } from './selection'
import { SortButton, SortHead } from './sort'

// The data tables of the app (ADR 0023): TanStack Table bound once to the atoms of the
// table. Each part of a table is a file of this folder; this one assembles them.

export type {
  ExpandedState,
  Row as DataTableRowModel,
  RowSelectionState,
  SortingState,
} from '@tanstack/react-table'

const { useAppTable, createAppColumnHelper } = createTableHook({
  features: dataTableFeatures,
  tableContext,
  cellContext,
  headerContext,
  // One column sorts at a time: up, then down, then a third click unsorts it.
  enableMultiSort: false,
  enableSortingRemoval: true,
  sortDescFirst: false,
  // A row opens on a detail the screen gives, not on rows of its own. An open detail stays
  // open when the rows come again (the API sorted them): sorting is the same action
  // wherever the rows are sorted.
  getRowCanExpand: () => true,
  autoResetExpanded: false,
  tableComponents: {
    Header: DataTableHeader,
    Body: DataTableBody,
    Row: DataTableRow,
    DetailRow: DataTableDetailRow,
  },
  headerComponents: { SortHead, SortButton, SelectAllCheckbox },
  cellComponents: { SelectRowCheckbox, ExpandButton },
})

/**
 * The table of a screen: `table.AppTable` around a `Table` atom; in it, `table.Header`
 * and `table.Body`, whose rows are `table.Row` and `table.DetailRow`. The columns, the
 * data, the labels and the content of a detail come from the screen. The sort is local,
 * or controlled (`state.sorting` and `onSortingChange`, kept in the URL); `manualSorting`
 * when the API sorts the rows.
 */
export const useDataTable = useAppTable

/**
 * The helper that builds the columns of a data table. A column renders its header (a
 * `TableHead`, or `header.SortHead` and `header.SortButton`) and its cells (a
 * `TableCell` or a `TableHead` with `scope="row"`); `header.SelectAllCheckbox`,
 * `cell.SelectRowCheckbox` and `cell.ExpandButton` take the name the screen gives.
 */
export const createDataTableColumnHelper = createAppColumnHelper
