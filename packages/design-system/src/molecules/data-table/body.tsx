import { type ComponentProps, useId } from 'react'

import { TableBody } from '@portflow/design-system/atoms/table'

import { useTableContext } from './contexts'
import { DetailIdPrefixContext } from './detail-id-context'
import { DataTableRow } from './row'

/**
 * The body of the table. Without children, it shows each row in the order of the table;
 * with them, the screen maps the rows itself, to give each its `DetailRow`.
 */
export function DataTableBody({ children, ...props }: ComponentProps<'tbody'>) {
  const table = useTableContext()
  const prefix = useId()

  return (
    <DetailIdPrefixContext value={prefix}>
      <TableBody {...props}>
        {children ?? table.getRowModel().rows.map((row) => <DataTableRow key={row.id} row={row} />)}
      </TableBody>
    </DetailIdPrefixContext>
  )
}
