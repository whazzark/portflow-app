import { ChevronRightIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

import { Button } from '@portflow/design-system/atoms/button'
import { cn } from '@portflow/design-system/lib/utils'

// Kept apart from `atoms/table/table.tsx`, which the shadcn CLI writes.

type TableExpandButtonProps = Omit<ComponentProps<typeof Button>, 'variant' | 'size'> & {
  /** Whether the detail of the row shows. The screen owns it. */
  'aria-expanded': boolean
  /** The id of the `TableDetailRow` the button opens. */
  'aria-controls': string
}

/**
 * The button that opens the detail of a row, in a cell of that row: a ghost button of
 * 24px whose chevron points to the row when closed and down to its detail when open. Its
 * name, given by the screen, says what it shows ("Weighings of Hold 1"). An open row takes
 * the fill of a hovered one (`TableRow`).
 */
export function TableExpandButton({
  className,
  type = 'button',
  ...props
}: TableExpandButtonProps) {
  return (
    <Button
      type={type}
      variant="ghost"
      size="icon"
      data-slot="table-expand-button"
      className={cn(
        // The chevron turns in step with the detail row (`TableDetailCell`).
        'size-6 align-middle hover:bg-border in-data-[state=selected]:hover:bg-secondary aria-expanded:[&>svg]:rotate-90 [&>svg]:transition-transform [&>svg]:duration-200 motion-reduce:[&>svg]:transition-none',
        className,
      )}
      {...props}
    >
      <ChevronRightIcon aria-hidden />
    </Button>
  )
}

type TableDetailRowProps = ComponentProps<'tr'> & {
  /** Whether the detail shows: the `aria-expanded` of its button. The screen owns it. */
  open: boolean
}

/**
 * The detail of the row above it, which its `TableExpandButton` controls (its `id`), with
 * one `TableDetailCell` that spans every column. It stays in the table while closed, so
 * that the button always controls it and it can shrink: closed, it is inert and hidden
 * from assistive technologies, and nothing of it shows.
 */
export function TableDetailRow({ open, className, ...props }: TableDetailRowProps) {
  return (
    <tr
      data-slot="table-detail-row"
      data-state={open ? 'open' : 'closed'}
      inert={!open}
      aria-hidden={open ? undefined : true}
      className={cn('group/detail-row', className)}
      {...props}
    />
  )
}

type TableDetailCellProps = ComponentProps<'td'> & {
  /** The number of columns of the table: the detail spans them all. */
  colSpan: number
}

/**
 * The cell of a `TableDetailRow`. A row cannot animate its height: a grid inside the cell
 * grows from 0fr to 1fr, in the 200ms of a dialog and the easing of every transition of
 * the package, at once under reduced motion. The fill of the open row and the line below
 * the detail are drawn inside the part that grows, so that the detail joins its row, does
 * not tint on hover as a row of its own, and shows nothing when closed. Its text wraps.
 */
export function TableDetailCell({ className, children, ...props }: TableDetailCellProps) {
  return (
    <td data-slot="table-detail-cell" className="p-0" {...props}>
      <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-200 group-data-[state=open]/detail-row:grid-rows-[1fr] motion-reduce:transition-none">
        <div className="min-h-0 overflow-hidden">
          <div
            className={cn('border-b bg-muted px-2 py-cell text-body whitespace-normal', className)}
          >
            {children}
          </div>
        </div>
      </div>
    </td>
  )
}
