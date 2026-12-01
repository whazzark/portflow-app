import type { Row, RowData } from '@tanstack/react-table'
import type { ComponentProps } from 'react'

import { TableRow } from '@portflow/design-system/atoms/table'

import { useAppTableContext } from './contexts'
import type { DataTableFeatures } from './features'

type DataTableRowProps<TData extends RowData> = Omit<ComponentProps<'tr'>, 'children'> & {
  row: Row<DataTableFeatures, TData>
}

/**
 * A row of the body: each cell as its column renders it (a `TableCell`, or a `TableHead`
 * that heads the row). A selected row says so (`data-state="selected"`).
 */
export function DataTableRow<TData extends RowData>({ row, ...props }: DataTableRowProps<TData>) {
  const table = useAppTableContext<TData>()

  return (
    <TableRow data-state={row.getIsSelected() ? 'selected' : undefined} {...props}>
      {row.getAllCells().map((cell) => (
        <table.AppCell key={cell.id} cell={cell}>
          {(part) => <part.FlexRender />}
        </table.AppCell>
      ))}
    </TableRow>
  )
}
