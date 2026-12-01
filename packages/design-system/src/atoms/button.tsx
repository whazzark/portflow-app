import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import * as React from 'react'

import { cn } from '@portflow/design-system/lib/utils'

// Forced colours drop the focus ring, a shadow: `outline-hidden` keeps a transparent
// outline they paint, on keyboard focus only (`outline-none` at rest), so that the focused
// button is the only one outlined there. The ring is drawn in `ring`, the colour of the primary fill
// (`destructive` on a destructive button): on those two fills, a halo of the page colour
// sets it apart. Invalid, only the border turns danger: the ring stays in `ring`, as on every
// control.
const buttonVariants = cva(
  "inline-flex max-w-full shrink-0 items-center justify-center gap-2 rounded-control text-label whitespace-nowrap transition-colors outline-none focus-visible:border-ring focus-visible:ring-focus focus-visible:ring-ring focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:ring-destructive focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        // The button of a file input repeats this look (`atoms/input.tsx`): change both.
        outline:
          'border border-input bg-background shadow-control hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:hover:bg-input/35',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-border',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-control px-control-x',
        icon: 'size-control',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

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

export { Button, buttonVariants }
