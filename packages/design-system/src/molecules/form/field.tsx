import { type ComponentProps, useId, useState } from 'react'

import { Field as FieldAtom } from '@portflow/design-system/atoms/field'

import { FieldDescriptionContext } from './field-description-context'
import { FieldDisabledContext } from './field-disabled-context'
import { FieldIdsContext } from './field-ids-context'
import { useFieldSetDisabled } from './field-set-disabled-context'
import { FieldUnitContext } from './field-unit-context'

type FieldProps = ComponentProps<typeof FieldAtom> & {
  /** Disables the input of the field and dims its label. */
  disabled?: boolean
}

/**
 * One field of a form, on the field atom: its label, its input (alone, or in a group with
 * its unit), its description and its error, one under the other, or beside (`orientation`). A disabled one says so to the
 * atom (`data-disabled`).
 */
export function Field({ disabled: ownDisabled = false, ...props }: FieldProps) {
  const id = useId()
  const setDisabled = useFieldSetDisabled()
  // A field in a disabled set of fields is disabled too.
  const disabled = ownDisabled || setDisabled
  const [descriptionShown, setDescriptionShown] = useState(false)
  const [unitShown, setUnitShown] = useState(false)

  return (
    <FieldIdsContext
      value={{
        input: `${id}-input`,
        label: `${id}-label`,
        unit: `${id}-unit`,
        description: `${id}-description`,
        error: `${id}-error`,
      }}
    >
      <FieldDisabledContext value={disabled}>
        <FieldDescriptionContext value={{ shown: descriptionShown, setShown: setDescriptionShown }}>
          <FieldUnitContext value={{ shown: unitShown, setShown: setUnitShown }}>
            <FieldAtom data-disabled={disabled ? 'true' : undefined} {...props} />
          </FieldUnitContext>
        </FieldDescriptionContext>
      </FieldDisabledContext>
    </FieldIdsContext>
  )
}
