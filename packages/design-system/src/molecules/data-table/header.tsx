import type { ComponentProps } from 'react'

import { TableHeader, TableRow } from '@portflow/design-system/atoms/table'

import { useAppTableContext } from './contexts'

type DataTableHeaderProps = Omit<ComponentProps<'thead'>, 'children'>

/**
 * The header of the table: one row per level of columns, each header as its column
 * renders it (a `TableHead`, or a `SortHead` for a column the user sorts).
 */
export function DataTableHeader(props: DataTableHeaderProps) {
  const table = useAppTableContext()

  return (
    <TableHeader {...props}>
      {table.getHeaderGroups().map((group) => (
        <TableRow key={group.id}>
          {group.headers.map((header) => (
            <table.AppHeader key={header.id} header={header}>
              {(part) => <part.FlexRender />}
            </table.AppHeader>
          ))}
        </TableRow>
      ))}
    </TableHeader>
  )
}
