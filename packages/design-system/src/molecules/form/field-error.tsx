import type { ComponentProps } from 'react'

import { cn } from '@portflow/design-system/lib/utils'

import { useFieldIds } from './field'
import { useShownError } from './shown-error'

type FieldErrorProps = Omit<ComponentProps<'p'>, 'children'>

/**
 * The error of the field, under it, read out when it appears. Empty while there is none:
 * then it takes no room but stays in the accessibility tree (`sr-only`, not `hidden`), as
 * a live region a screen reader watches only if it is there before its text.
 */
export function FieldError({ className, ...props }: FieldErrorProps) {
  const { error } = useFieldIds()
  const message = useShownError()

  return (
    <p
      id={error}
      aria-live="polite"
      className={cn('text-body text-danger empty:sr-only', className)}
      {...props}
    >
      {message}
    </p>
  )
}
