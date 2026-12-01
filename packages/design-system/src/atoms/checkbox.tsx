import { CheckIcon, MinusIcon } from 'lucide-react'
import { Checkbox as CheckboxPrimitive } from 'radix-ui'
import * as React from 'react'

import { cn } from '@portflow/design-system/lib/utils'

function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        'peer relative size-4 shrink-0 after:absolute after:-inset-hit rounded-item border border-input shadow-control transition-shadow outline-none disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground dark:bg-input/30 dark:data-[state=checked]:bg-primary',
        // Partly checked (a box that selects every row, when only some are): the fill of a
        // checked box, with a dash.
        'data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground dark:data-[state=indeterminate]:bg-primary',
        // On focus, `outline-hidden`: a transparent outline, which forced colours paint where they
        // drop the ring.
        // The offset keeps the ring apart from a checked box, which has its colour.
        'focus-visible:border-ring focus-visible:ring-focus focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background focus-visible:outline-hidden',
        // Hovered, the box or the text of its label, an unchecked box darkens its border.
        'hover:enabled:data-[state=unchecked]:not-aria-invalid:border-text in-[label:hover]:enabled:data-[state=unchecked]:not-aria-invalid:border-text',
        // Invalid, its border in danger; on focus, the ordinary ring, as every control.
        'aria-invalid:border-destructive',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none"
      >
        {props.checked === 'indeterminate' ? (
          <MinusIcon className="size-3.5" />
        ) : (
          <CheckIcon className="size-3.5" />
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
