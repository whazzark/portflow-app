import { cva } from 'class-variance-authority'

// Forced colours drop the focus ring, a shadow: `outline-hidden` keeps a transparent
// outline they paint, on keyboard focus only (`outline-none` at rest), so that the focused
// button is the only one outlined there. The ring is drawn in `ring`, the colour of the primary fill
// (`destructive` on a destructive button): on those two fills, a halo of the page colour
// sets it apart. Invalid, only the border turns danger: the ring stays in `ring`, as on every
// control.
export const buttonVariants = cva(
  "inline-flex max-w-full shrink-0 items-center justify-center gap-2 rounded-control text-label whitespace-nowrap transition-colors outline-none focus-visible:border-ring focus-visible:ring-focus focus-visible:ring-ring focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:ring-destructive focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        // The button of a file input repeats this look (`atoms/input/input.tsx`): change both.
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
