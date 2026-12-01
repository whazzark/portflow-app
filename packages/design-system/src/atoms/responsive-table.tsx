import type { ComponentProps } from 'react'

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@portflow/design-system/atoms/table'
import { cn } from '@portflow/design-system/lib/utils'

/*
 * A dense table that becomes one card per row below `md`: the table atom, with only
 * the CSS changing at narrow widths. The header row is visually hidden there and each
 * cell shows its column name (`label`) before its value instead. Changing how a table
 * is displayed makes some browsers drop its semantics: each part declares its role,
 * on the element that already has it, so the lint rule that prefers tags is off here.
 */
/* oxlint-disable jsx-a11y/prefer-tag-over-role */

export function ResponsiveTable({ className, ...props }: ComponentProps<'table'>) {
  return <Table role="table" className={cn('max-md:block', className)} {...props} />
}

export function ResponsiveTableCaption({ className, ...props }: ComponentProps<'caption'>) {
  return (
    <TableCaption
      // Above the table, at its start, as the table's caption; a block on a card layout,
      // so that it spans the width instead of shrinking to its text.
      className={cn('max-md:block', className)}
      {...props}
    />
  )
}

export function ResponsiveTableHeader({ className, ...props }: ComponentProps<'thead'>) {
  return <TableHeader role="rowgroup" className={cn('max-md:sr-only', className)} {...props} />
}

export function ResponsiveTableBody({ className, ...props }: ComponentProps<'tbody'>) {
  return (
    <TableBody
      role="rowgroup"
      // The table's body drops the line under its last row, where the table ends. A card
      // is whole: the last one keeps its border, with the same selector so that it wins.
      className={cn(
        'max-md:flex max-md:flex-col max-md:gap-3 max-md:[&_tr:last-child]:border',
        className,
      )}
      {...props}
    />
  )
}

export function ResponsiveTableRow({ className, ...props }: ComponentProps<'tr'>) {
  return (
    <TableRow
      role="row"
      className={cn(
        // A card on the surface, its lines as tall as the rows of the table (the padding of
        // a cell); a selected or hovered row keeps the table's fill, whose selector is
        // stronger than the surface.
        'max-md:flex max-md:flex-col max-md:rounded-card max-md:border max-md:bg-surface max-md:p-3',
        className,
      )}
      {...props}
    />
  )
}

/**
 * The header of a column, or of a row with `scope="row"`: the title of its card, with no
 * column name before it.
 */
export function ResponsiveTableHead({ scope, className, ...props }: ComponentProps<'th'>) {
  return (
    <TableHead
      role={scope === 'row' ? 'rowheader' : 'columnheader'}
      scope={scope}
      className={cn('max-md:px-0 max-md:whitespace-normal max-md:wrap-anywhere', className)}
      {...props}
    />
  )
}

type ResponsiveTableCellProps = ComponentProps<'td'> & {
  /** The name of the column, shown before the value when the row is a card. */
  label: string
}

export function ResponsiveTableCell({ label, className, ...props }: ResponsiveTableCellProps) {
  return (
    <TableCell
      role="cell"
      data-label={label}
      className={cn(
        // On a card the name of the column keeps its width; a long value wraps under itself,
        // at the end of the card, and never widens it. The name is drawn with an empty
        // alternative: the header of its column already names the cell to a screen reader.
        "max-md:flex max-md:justify-between max-md:gap-4 max-md:px-0 max-md:text-right max-md:whitespace-normal max-md:wrap-anywhere max-md:before:shrink-0 max-md:before:text-left max-md:before:text-label max-md:before:text-text-muted max-md:before:content-[attr(data-label)_/_'']",
        className,
      )}
      {...props}
    />
  )
}
