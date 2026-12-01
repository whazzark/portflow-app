import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from 'lucide-react'
import { type ComponentProps, createContext, useContext } from 'react'

import { TableHead } from '@portflow/design-system/atoms/table'
import { cn } from '@portflow/design-system/lib/utils'

// Kept apart from `atoms/table/table.tsx`, which the shadcn CLI writes.

/** The order of a column: sorted up, down, or not at all. */
export type TableSort = 'ascending' | 'descending' | 'none'

const TableSortContext = createContext<TableSort>('none')

type TableSortHeadProps = ComponentProps<typeof TableHead> & {
  /** The order the screen sorts this column in; it owns the order and sorts the rows. */
  sort: TableSort
}

/**
 * The header of a column the user can sort. It says the order to assistive technologies
 * (`aria-sort`, on one column at a time) and gives it to its `TableSortButton`.
 */
export function TableSortHead({ sort, children, ...props }: TableSortHeadProps) {
  return (
    <TableHead aria-sort={sort === 'none' ? undefined : sort} {...props}>
      <TableSortContext value={sort}>{children}</TableSortContext>
    </TableHead>
  )
}

const SORT_ICONS = {
  ascending: ArrowUpIcon,
  descending: ArrowDownIcon,
  none: ArrowUpDownIcon,
} as const

/**
 * The button that sorts a column, in its `TableSortHead`: its label, and an icon for the
 * order. The whole of it is the target, but only its icon answers the hover. It reaches
 * 4px past the label on each side, inside the padding of the header, so that its focus
 * ring stays within the table.
 */
export function TableSortButton({
  className,
  children,
  type = 'button',
  ...props
}: ComponentProps<'button'>) {
  const sort = useContext(TableSortContext)
  const Icon = SORT_ICONS[sort]

  return (
    <button
      type={type}
      data-slot="table-sort-button"
      data-sort={sort}
      className={cn(
        'group/sort',
        // In a column aligned right (quantities), the label ends at the edge of the numbers:
        // the icon goes before it.
        '-mx-1 inline-flex h-6 scroll-mx-2 items-center align-middle gap-1.5 rounded-item px-1 text-label whitespace-nowrap text-text in-[.text-right]:flex-row-reverse',
        // Forced colours drop the ring, a shadow: a transparent outline is what they paint.
        'outline-none focus-visible:outline-hidden focus-visible:ring-focus focus-visible:ring-ring',
        className,
      )}
      {...props}
    >
      {children}
      {/* Only the icon answers the hover: a muted box, which its negative margin keeps
          from widening the 6px between the label and the icon. */}
      <span
        data-slot="table-sort-icon"
        className="-mx-0.5 inline-flex shrink-0 rounded-item p-0.5 transition-colors group-hover/sort:bg-muted"
      >
        <Icon
          aria-hidden
          className={cn(
            'size-3.5',
            sort === 'none' && 'text-text-muted transition-colors group-hover/sort:text-text',
          )}
        />
      </span>
    </button>
  )
}
