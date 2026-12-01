import type { ComponentProps } from 'react'

import { Skeleton } from '@portflow/design-system/atoms/skeleton'
import { cn } from '@portflow/design-system/lib/utils'

/**
 * What a section or a page shows while its data loads: a live region (`status`) that
 * holds the label read to assistive technologies, and a placeholder of the content.
 */
export function LoadingState({ className, ...props }: ComponentProps<'output'>) {
  return <output className={cn('flex w-full flex-col gap-3', className)} {...props} />
}

/** The text of the loading state, such as "Loading…". */
export function LoadingStateLabel({ className, ...props }: ComponentProps<'p'>) {
  return <p className={cn('text-body text-text-muted', className)} {...props} />
}

/**
 * Grey shapes standing for the content that loads; hidden from assistive technologies.
 * Give it `Skeleton` shapes like the content it stands for (rows of a table, a form),
 * so that the page moves less when the content comes; with none, three lines.
 */
export function LoadingStatePlaceholder({
  className,
  children,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div aria-hidden className={cn('flex flex-col gap-2', className)} {...props}>
      {children ?? (
        <>
          <Skeleton className="h-control w-full" />
          <Skeleton className="h-control w-full" />
          <Skeleton className="h-control w-2/3" />
        </>
      )}
    </div>
  )
}
