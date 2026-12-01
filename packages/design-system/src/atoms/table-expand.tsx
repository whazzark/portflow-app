import { ChevronRightIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

import { Button } from '@portflow/design-system/atoms/button'
import { cn } from '@portflow/design-system/lib/utils'

// Kept apart from `atoms/table.tsx`, which the shadcn CLI writes.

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
        'size-6 align-middle hover:bg-border aria-expanded:[&>svg]:rotate-90 [&>svg]:transition-transform motion-reduce:[&>svg]:transition-none',
        className,
      )}
      {...props}
    >
      <ChevronRightIcon aria-hidden />
    </Button>
  )
}

/**
 * The detail of the row above it, which its `TableExpandButton` controls: one cell that
 * spans every column (`colSpan`). It shares the fill of the open row, with no line between
 * them, and does not tint on hover as a row of its own; its text wraps. Keep it rendered
 * and `hidden` while closed, so that the button always controls it.
 */
export function TableDetailRow({ className, ...props }: ComponentProps<'tr'>) {
  return (
    <tr
      data-slot="table-detail-row"
      className={cn('border-b bg-muted [&>td]:whitespace-normal', className)}
      {...props}
    />
  )
}
