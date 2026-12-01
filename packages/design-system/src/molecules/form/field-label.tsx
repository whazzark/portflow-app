import type { ComponentProps } from 'react'

import { FieldLabel as FieldLabelAtom } from '@portflow/design-system/atoms/field'

import { useFieldDisabled, useFieldIds } from './field'

type FieldLabelProps = ComponentProps<typeof FieldLabelAtom>

/**
 * The label of the field, on the field atom, bound to its input (a radio group, which a
 * `label` cannot name, is named by its id). It sits before the
 * input, so CSS cannot see a disabled one: it dims when its field is disabled
 * (`data-disabled`, absent otherwise).
 */
export function FieldLabel(props: FieldLabelProps) {
  const { input, label } = useFieldIds()
  const disabled = useFieldDisabled()

  return (
    <FieldLabelAtom
      id={label}
      htmlFor={input}
      data-disabled={disabled ? '' : undefined}
      {...props}
    />
  )
}
