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
        'group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

export { Label }
