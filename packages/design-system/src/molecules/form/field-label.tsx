import type { ComponentProps } from 'react'

import { FieldLabel as FieldLabelAtom } from '@portflow/design-system/atoms/field'

import { useFieldDisabled } from './field-disabled-context'
import { useFieldIds } from './field-ids-context'
import { useOption } from './option-context'

type FieldLabelProps = ComponentProps<typeof FieldLabelAtom>

/**
 * The label of the field, on the field atom, bound to its input (a radio group, which a
 * `label` cannot name, is named by its id). Inside one choice (`field.Radio`), it is the
 * label of that choice's radio. It sits before its control, so CSS cannot see a disabled
 * one: it dims when its field is disabled (`data-disabled`, absent otherwise).
 */
export function FieldLabel(props: FieldLabelProps) {
  const { input, label } = useFieldIds()
  const disabled = useFieldDisabled()
  const option = useOption()

  return (
    <FieldLabelAtom
      id={option === null ? label : undefined}
      htmlFor={option === null ? input : option.id}
      data-disabled={disabled ? '' : undefined}
      {...props}
    />
  )
}
