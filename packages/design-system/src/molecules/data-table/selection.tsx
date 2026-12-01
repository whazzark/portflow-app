import type { ComponentProps } from 'react'

import { Checkbox } from '@portflow/design-system/atoms/checkbox'

import { useCellContext, useTableContext } from './contexts'

type SelectCheckboxProps = Omit<
  ComponentProps<typeof Checkbox>,
  'checked' | 'defaultChecked' | 'onCheckedChange'
> & {
  /** What the box selects, given by the screen. */
  'aria-label': string
}

/**
 * The box, in a header, that selects every row: checked when they all are, partly when
 * some are. Checking it selects them all; unchecking it clears them all.
 */
export function SelectAllCheckbox(props: SelectCheckboxProps) {
  const table = useTableContext()
  const all = table.getIsAllRowsSelected()
  const some = table.getIsSomeRowsSelected()

  return (
    <Checkbox
      checked={all || (some ? 'indeterminate' : false)}
      onCheckedChange={(checked) => table.toggleAllRowsSelected(checked === true)}
      {...props}
    />
  )
}

/** The box, in a cell, that selects its row. A row that cannot be selected disables it. */
export function SelectRowCheckbox({ disabled, ...props }: SelectCheckboxProps) {
  const { row } = useCellContext()

  return (
    <Checkbox
      checked={row.getIsSelected()}
      onCheckedChange={(checked) => row.toggleSelected(checked === true)}
      disabled={disabled || !row.getCanSelect()}
      {...props}
    />
  )
}
