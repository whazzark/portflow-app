import * as React from 'react'

import { cn } from '@portflow/design-system/lib/utils'

// The look of an input (`atoms/input/input.tsx`), over several lines: change the two together.
function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'flex w-full min-w-0 rounded-control border border-input bg-surface px-control-x py-2 text-control shadow-control transition-colors outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:opacity-50 dark:bg-input/30',
        // It opens at two lines (64px) and grows with its text where the browser can size a
        // field to its content. It is resized only in height: a wider textarea would leave
        // the column of its form.
        'field-sizing-content min-h-16 resize-y',
        // Hovered, an editable textarea darkens its border to the colour of the text; a
        // read-only one keeps its resting border. The condition reads the `readonly`
        // attribute inside `:where()`, so the hover keeps the specificity of one
        // pseudo-class: focus and an error come later in the stylesheet and keep theirs.
        'hover:not-[:where([readonly])]:border-text',
        // Read-only, it takes the muted fill: its value is shown, not edited. The variant
        // reads the `readonly` attribute: `:read-only` matches a disabled textarea too.
        '[&[readonly]]:bg-surface-muted',
        // On focus, `outline-hidden`: a transparent outline, which forced colours paint where
        // they drop the ring. The ring shows at once: only the colours fade.
        'focus-visible:border-ring focus-visible:ring-focus focus-visible:ring-ring focus-visible:outline-hidden',
        // An error draws its border in danger; focused, the ordinary ring over that border.
        'aria-invalid:border-destructive',
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
