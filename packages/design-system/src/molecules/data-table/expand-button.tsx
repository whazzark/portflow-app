import type { ComponentProps } from 'react'

import { TableExpandButton } from '@portflow/design-system/atoms/table-expand'

import { useCellContext } from './contexts'
import { useDetailId } from './detail-id-context'

type ExpandButtonProps = Omit<
  ComponentProps<typeof TableExpandButton>,
  'aria-expanded' | 'aria-controls' | 'onClick'
> & {
  /** What the detail shows, given by the screen. */
  'aria-label': string
}

/**
 * The button, in a cell, that opens and closes the detail of its row: the `DetailRow`
 * the screen renders below it. A row that cannot open shows none.
 */
export function ExpandButton(props: ExpandButtonProps) {
  const { row } = useCellContext()
  const detailId = useDetailId(row.id)

  if (!row.getCanExpand()) {
    return null
  }

  return (
    <TableExpandButton
      aria-expanded={row.getIsExpanded()}
      aria-controls={detailId}
      onClick={() => row.toggleExpanded()}
      {...props}
    />
  )
}
