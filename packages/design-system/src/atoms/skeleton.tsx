import type { ComponentProps } from 'react'

import { cn } from '@portflow/design-system/lib/utils'

/**
 * A quiet shape standing for content that loads. It pulses, and stays still when the
 * user asks for reduced motion; forced colours keep its shape in a system colour.
 */
function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        'animate-pulse rounded-control bg-surface-muted motion-reduce:animate-none',
        'forced-colors:bg-[GrayText]',
        className,
      )}
      {...props}
    />
  )
}

export { Skeleton }
