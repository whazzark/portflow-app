import { Label as LabelPrimitive } from 'radix-ui'
import * as React from 'react'

import { cn } from '@portflow/design-system/lib/utils'

function Label({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        'flex items-start gap-2 text-label select-none',
        // A control inside the label sits on its first line, not in the middle of all its
        // lines: the 16px checkbox, 2px down, is centred on the 20px line.
        '*:data-[slot=checkbox]:mt-0.5',
        // Disabled, the text dims to half: when the control is inside the label, after it
        // (`peer`), in a disabled group, or when the label says so (`data-disabled`), as a
        // label before its control cannot see it. The colour, not the opacity: a control
        // inside the label dims itself, and an opacity would dim it twice.
        'has-disabled:cursor-not-allowed has-disabled:text-current/50',
        'peer-disabled:cursor-not-allowed peer-disabled:text-current/50',
        'data-[disabled=true]:cursor-not-allowed data-[disabled=true]:text-current/50',
        'group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:text-current/50',
        // Forced colours paint every text in the text colour: the disabled one of the system
        // keeps it dim.
        'forced-colors:has-disabled:text-[GrayText] forced-colors:peer-disabled:text-[GrayText]',
        'forced-colors:data-[disabled=true]:text-[GrayText] forced-colors:group-data-[disabled=true]:text-[GrayText]',
        className,
      )}
      {...props}
    />
  )
}

export { Label }
