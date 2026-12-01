import type { ComponentProps } from 'react'

import { FieldError } from '@portflow/design-system/atoms/field'

// Kept apart from `atoms/field/field.tsx`, which the shadcn CLI writes.

type FieldLiveErrorProps = ComponentProps<typeof FieldError> & {
  /** The id the control of the field names in its `aria-describedby`. */
  id: string
}

/**
 * The error of a field, built on the `FieldError` of shadcn/ui: its children, or its
 * `errors` (each message once, a list when several), in `text-body` and `danger`.
 *
 * Unlike that part, it is always there, as a polite live region: a screen reader reads out
 * only a region that was there before its text, and `role="alert"` would interrupt once per
 * field when a form is submitted with errors. Empty, it takes no room (`sr-only`) but stays
 * in the accessibility tree.
 */
export function FieldLiveError({ id, ...props }: FieldLiveErrorProps) {
  return (
    <div id={id} data-slot="field-live-error" aria-live="polite" className="empty:sr-only">
      <FieldError role={undefined} {...props} />
    </div>
  )
}
