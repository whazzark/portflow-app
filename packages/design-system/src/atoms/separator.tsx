import { Separator as SeparatorPrimitive } from 'radix-ui'
import * as React from 'react'

import { cn } from '@portflow/design-system/lib/utils'

/**
 * A hairline between two groups, in `border`; in the colour of the text in forced colours.
 * Decorative by default, so that a screen reader skips it; `decorative={false}` makes it a
 * `separator` a screen reader announces.
 */
function Separator({
  className,
  orientation = 'horizontal',
  decorative = true,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root>) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        // A fill, which forced colours paint as the page: there it takes the text colour.
        'shrink-0 bg-border forced-colors:bg-[CanvasText] data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px',
        className,
      )}
      {...props}
    />
  )
}

export { Separator }
