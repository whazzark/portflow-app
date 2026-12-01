import * as React from 'react'

import { cn } from '@portflow/design-system/lib/utils'

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'h-control w-full min-w-0 rounded-control border border-input bg-surface px-control-x py-1 text-control shadow-control transition-colors outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:opacity-50 dark:bg-input/30',
        // Hovered, an editable input darkens its border to the colour of the text; a
        // read-only one keeps its resting border. The condition reads the `readonly`
        // attribute inside `:where()`, so the hover keeps the specificity of one
        // pseudo-class: focus and an error come later in the stylesheet, with the same
        // specificity, and keep their own border.
        'hover:not-[:where([readonly])]:border-text',
        // The button of a file input takes the look of the outline variant of the button
        // (`atoms/button/button-variants.ts`): change the two together. A pseudo-element cannot render the
        // Button, so its classes are repeated with `file:`. It differs in two points: the
        // height of the content box, not of a control, so that it fits and sits centred;
        // and no focus ring, as the input takes focus. Its border is border-strong in both
        // themes, as the Button's: in dark, it falls under 3:1 against the 30% fill of the
        // input, by the maintainer's decision.
        'file:me-2 file:inline-flex file:h-full file:items-center file:rounded-control file:border file:border-input file:bg-background file:px-control-x file:text-label file:text-foreground file:shadow-control file:transition-colors file:hover:bg-accent file:hover:text-accent-foreground dark:file:bg-input/30 dark:file:hover:bg-input/35',
        // Read-only, it takes the muted fill: its value is shown, not edited. The variant
        // reads the `readonly` attribute: `:read-only` matches a disabled or a file input
        // too. Its specificity outweighs the dark fill.
        '[&[readonly]]:bg-surface-muted',
        // On focus, `outline-hidden`: a transparent outline, which forced colours paint where
        // they drop the ring. The ring shows at once: only the colours fade. A ring at the
        // width of the token, outside the 1px border in `ring`.
        'focus-visible:border-ring focus-visible:ring-focus focus-visible:ring-ring focus-visible:outline-hidden',
        // An error draws its border in danger, after focus so that it keeps it. Focused, it
        // draws the ordinary ring over that border; at rest, no ring (`ring-focus` is on focus).
        'aria-invalid:border-destructive',
        className,
      )}
      {...props}
    />
  )
}

export { Input }
