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
        // The button of a file input is outlined, so that it reads as a button and not as
        // a value: a hairline of the input's border on its transparent fill, the corners of
        // an item, a gap before the file name, the height of the content box so that it sits
        // centred. On the 30% dark fill, border-strong falls under 3:1: there the hairline
        // takes text-muted.
        'file:me-2 file:inline-flex file:h-full file:items-center file:rounded-item file:border file:border-input file:bg-transparent file:px-2 file:text-label file:text-foreground dark:file:border-text-muted',
        // Read-only, it takes the muted fill: its value is shown, not edited. The variant
        // reads the `readonly` attribute: `:read-only` matches a disabled or a file input
        // too. Its specificity outweighs the dark fill.
        '[&[readonly]]:bg-surface-muted',
        // On focus, `outline-hidden`: a transparent outline, which forced colours paint where
        // they drop the ring. The ring shows at once: only the colours fade.
        'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden',
        // An error draws its border in danger, after focus so that it keeps it. Focused, it
        // draws the ordinary ring over that border; at rest, no ring (`ring-3` is on focus).
        'aria-invalid:border-destructive',
        className,
      )}
      {...props}
    />
  )
}

export { Input }
