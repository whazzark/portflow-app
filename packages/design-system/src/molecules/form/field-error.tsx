import type { ComponentProps } from 'react'

import { FieldError as FieldErrorAtom } from '@portflow/design-system/atoms/field'

import { useFieldIds } from './field'
import { useShownError } from './shown-error'

type FieldErrorProps = Omit<ComponentProps<typeof FieldErrorAtom>, 'children'>

/**
 * The error of the field, on the field atom: under it, read out when it appears, empty
 * while there is none (the atom keeps it in the accessibility tree).
 */
export function FieldError(props: FieldErrorProps) {
  const { error } = useFieldIds()
  const message = useShownError()

  return (
    <FieldErrorAtom id={error} {...props}>
      {message}
    </FieldErrorAtom>
  )
}
