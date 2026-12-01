import type { ComponentProps } from 'react'

import {
  type TableSort,
  TableSortButton,
  TableSortHead,
} from '@portflow/design-system/atoms/table-sort'

import { useHeaderContext } from './contexts'

const SORT_OF = { asc: 'ascending', desc: 'descending' } as const

/** The order the column of the header around the caller is sorted in. */
function useColumnSort(): TableSort {
  const header = useHeaderContext()
  const sorted = header.column.getIsSorted()

  return sorted === false ? 'none' : SORT_OF[sorted]
}

type SortHeadProps = Omit<ComponentProps<typeof TableSortHead>, 'sort'>

/** The header of a column the user sorts: it says the order of its column. */
export function SortHead(props: SortHeadProps) {
  const sort = useColumnSort()

  return <TableSortHead sort={sort} {...props} />
}

type SortButtonProps = Omit<ComponentProps<typeof TableSortButton>, 'onClick'>

/**
 * The button that sorts the column, in its `SortHead`, named by its label. A click sorts
 * up, then down; another column sorts up first.
 */
export function SortButton(props: SortButtonProps) {
  const header = useHeaderContext()

  return <TableSortButton onClick={header.column.getToggleSortingHandler()} {...props} />
}
