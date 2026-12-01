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
        // lines: the 16px checkbox or radio, 2px down, is centred on the 20px line.
        '*:data-[slot=checkbox]:mt-0.5 *:data-[slot=radio-group-item]:mt-0.5',
        // Clicking the text toggles the checkbox or takes the radio inside: the pointer says
        // so. Only over an enabled one, so that it never competes with the `not-allowed` of a
        // disabled one. The control is a button, which does not inherit the cursor: it takes
        // the pointer too, a child of the label or deeper (the control of a choice card).
        'has-[[data-slot=checkbox]:enabled]:cursor-pointer **:data-[slot=checkbox]:enabled:cursor-pointer',
        'has-[[data-slot=radio-group-item]:enabled]:cursor-pointer **:data-[slot=radio-group-item]:enabled:cursor-pointer',
        // Disabled, the text takes the muted colour: when the control is inside the label,
        // after it (`peer`), in a disabled group, or when the label says so (`data-disabled`),
        // as a label before its control cannot see it. A colour, not an opacity: a control
        // inside the label dims itself, and an opacity on the label would dim it twice.
        // `data-disabled` counts when present, empty as Radix writes it or `true`, not when
        // `false`, as JSX writes `data-disabled={false}`.
        'has-disabled:cursor-not-allowed has-disabled:text-text-muted',
        'peer-disabled:cursor-not-allowed peer-disabled:text-text-muted',
        'data-disabled:not-data-[disabled=false]:cursor-not-allowed data-disabled:not-data-[disabled=false]:text-text-muted',
        'group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:text-text-muted',
        // Forced colours paint every text in the text colour: the disabled one of the system
        // keeps it dim.
        'forced-colors:has-disabled:text-[GrayText] forced-colors:peer-disabled:text-[GrayText]',
        'forced-colors:data-disabled:not-data-[disabled=false]:text-[GrayText]',
        'forced-colors:group-data-[disabled=true]:text-[GrayText]',
        className,
      )}
      {...props}
    />
  )
}

export { Label }
