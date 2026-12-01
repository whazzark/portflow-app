import type { ComponentProps } from 'react'

import { FieldLiveError } from '@portflow/design-system/atoms/field-error'

import { useFieldIds } from './field-ids-context'
import { useShownError } from './use-shown-error'

type FieldErrorProps = Omit<ComponentProps<typeof FieldLiveError>, 'children' | 'id'>

/**
 * The error of the field, on the live field error: under it, read out when it appears,
 * empty while there is none (the atom keeps it in the accessibility tree).
 */
export function FieldError(props: FieldErrorProps) {
  const { error } = useFieldIds()
  const message = useShownError()

  return (
    <FieldLiveError id={error} {...props}>
      {message}
    </FieldLiveError>
  )
}
