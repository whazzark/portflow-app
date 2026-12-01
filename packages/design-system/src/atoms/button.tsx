import type { VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import * as React from 'react'

import { buttonVariants } from '@portflow/design-system/atoms/button-variants'
import { cn } from '@portflow/design-system/lib/utils'

function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  children,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : 'button'

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {asChild ? children : truncateText(children)}
    </Comp>
  )
}

/**
 * Wraps the text of a label in a span that truncates it: an inline-flex button cannot end
 * its own text with an ellipsis. Its icons stay where they are. With `asChild`, the child
 * truncates its own text.
 */
function truncateText(children: React.ReactNode): React.ReactNode {
  return React.Children.map(children, (child) =>
    typeof child === 'string' || typeof child === 'number' ? (
      <span className="min-w-0 truncate">{child}</span>
    ) : (
      child
    ),
  )
}

export { Button }

/** @deprecated Import it from `@portflow/design-system/atoms/button-variants`. */
// oxlint-disable-next-line react/only-export-components -- kept until apps/web imports it from its own file
export { buttonVariants } from '@portflow/design-system/atoms/button-variants'
