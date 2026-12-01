import {
  type AppCellComponent,
  type AppHeaderComponent,
  createTableHookContexts,
  type ReactTable,
  type RowData,
} from '@tanstack/react-table'

import type { DataTableFeatures } from './features'

/**
 * The contexts through which the parts of a data table read their table, their header
 * and their cell. They are bound once, by `useDataTable`.
 */
export const {
  tableContext,
  cellContext,
  headerContext,
  useTableContext,
  useCellContext,
  useHeaderContext,
} = createTableHookContexts<DataTableFeatures>()

/** The wrappers `useDataTable` adds to a table, which give a header or a cell its parts. */
type AppWrappers<TData extends RowData> = Readonly<{
  AppHeader: AppHeaderComponent<DataTableFeatures, TData, Record<never, never>>
  AppCell: AppCellComponent<DataTableFeatures, TData, Record<never, never>>
}>

/**
 * The table around the part that calls it, with its `AppHeader` and `AppCell`: the
 * table `table.AppTable` provides is the one `useDataTable` returned, which has them.
 */
export function useAppTableContext<TData extends RowData = RowData>(): ReactTable<
  DataTableFeatures,
  TData
> &
  AppWrappers<TData> {
  const table = useTableContext<TData>()

  return table as ReactTable<DataTableFeatures, TData> & AppWrappers<TData>
}
