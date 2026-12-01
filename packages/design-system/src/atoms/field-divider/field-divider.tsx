import type { ComponentProps } from 'react'

import { Separator } from '@portflow/design-system/atoms/separator'
import { cn } from '@portflow/design-system/lib/utils'

// Kept apart from `atoms/field/field.tsx`, which the shadcn CLI writes.

type FieldDividerProps = ComponentProps<'div'>

/**
 * A hairline between fields, decorative, built in place of the `FieldSeparator` of
 * shadcn/ui. Its children, if any, are a short text in the middle of the line: it sits
 * between two lines (line, text, line, 8px apart), with no fill behind it, so that it is
 * right on the page and on a surface alike. Without a text, it is one line. It takes 20px,
 * 8px into the 16px of a `FieldGroup` on each side; a text that wraps, in a narrow column
 * or zoomed in, makes it taller, centred between its lines (16px of line at least on each
 * side), never over the fields around.
 */
export function FieldDivider({ children, className, ...props }: FieldDividerProps) {
  const content = children !== undefined && children !== null && children !== false

  return (
    <div
      data-slot="field-divider"
      data-content={content}
      className={cn('-my-2 flex min-h-5 items-center gap-2', className)}
      {...props}
    >
      <Separator className="min-w-4 flex-1" />
      {content ? (
        <>
          <span data-slot="field-divider-content" className="text-center text-body text-text-muted">
            {children}
          </span>
          <Separator className="min-w-4 flex-1" />
        </>
      ) : null}
    </div>
  )
}
