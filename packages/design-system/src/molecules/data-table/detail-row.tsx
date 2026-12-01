import type { Row, RowData } from '@tanstack/react-table'
import type { ComponentProps } from 'react'

import { TableDetailCell, TableDetailRow } from '@portflow/design-system/atoms/table-expand'

import { useDetailId } from './detail-id-context'
import type { DataTableFeatures } from './features'

type DataTableDetailRowProps<TData extends RowData> = Omit<
  ComponentProps<typeof TableDetailCell>,
  'colSpan'
> & {
  row: Row<DataTableFeatures, TData>
}

/**
 * The detail of a row, below it, which its `ExpandButton` opens: one cell across every
 * column, whose content the screen gives. A row that cannot open has none.
 */
export function DataTableDetailRow<TData extends RowData>({
  row,
  ...props
}: DataTableDetailRowProps<TData>) {
  const id = useDetailId(row.id)

  if (!row.getCanExpand()) {
    return null
  }

  return (
    <TableDetailRow id={id} open={row.getIsExpanded()}>
      <TableDetailCell colSpan={row.getAllCells().length} {...props} />
    </TableDetailRow>
  )
}
