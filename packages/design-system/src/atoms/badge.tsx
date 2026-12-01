import type { VariantProps } from 'class-variance-authority'
import * as React from 'react'

import { badgeVariants } from '@portflow/design-system/atoms/badge-variants'
import { cn } from '@portflow/design-system/lib/utils'

function Badge({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge }
