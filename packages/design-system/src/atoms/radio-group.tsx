import { CircleIcon } from 'lucide-react'
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '@portflow/design-system/lib/utils'

/** A group of choices, one of which is taken: Tab reaches it, the arrows move the choice. */
function RadioGroup({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={cn('grid gap-3', className)}
      {...props}
    />
  )
}

/** One choice of a `RadioGroup`: a 16px circle, as the `Checkbox` is a 16px box. */
function RadioGroupItem({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        'peer relative aspect-square size-4 shrink-0 after:absolute after:-inset-hit rounded-pill border border-input text-primary shadow-control transition-shadow outline-none disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary dark:bg-input/30',
        // On focus, `outline-hidden`: a transparent outline, which forced colours paint where they
        // drop the ring. The offset keeps the ring apart from a taken circle, which has its colour.
        'focus-visible:border-ring focus-visible:ring-focus focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background focus-visible:outline-hidden',
        // Hovered, the circle or the text of its label, a free circle darkens its border:
        // not in an invalid group, which keeps the danger border.
        'hover:enabled:data-[state=unchecked]:not-aria-invalid:not-in-[[aria-invalid=true]]:border-text in-[label:hover]:enabled:data-[state=unchecked]:not-aria-invalid:not-in-[[aria-invalid=true]]:border-text',
        // In an invalid group, its border in danger, as an invalid checkbox.
        'aria-invalid:border-destructive in-[[aria-invalid=true]]:border-destructive',
        className,
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="relative flex items-center justify-center"
      >
        {/* Filled with the current colour, the primary, which forced colours replace. */}
        <CircleIcon className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 fill-current" />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  )
}

export { RadioGroup, RadioGroupItem }
