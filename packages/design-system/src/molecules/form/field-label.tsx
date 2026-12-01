import type { ComponentProps } from 'react'

import { FieldLabel as FieldLabelAtom } from '@portflow/design-system/atoms/field'

import { useFieldDisabled, useFieldIds } from './field'

type FieldLabelProps = ComponentProps<typeof FieldLabelAtom>

/**
 * The label of the field, on the field atom, bound to its input. It sits before the
 * input, so CSS cannot see a disabled one: it dims when its field is disabled
 * (`data-disabled`, absent otherwise).
 */
export function FieldLabel(props: FieldLabelProps) {
  const { input } = useFieldIds()
  const disabled = useFieldDisabled()

  return <FieldLabelAtom htmlFor={input} data-disabled={disabled ? '' : undefined} {...props} />
}
