import { type ComponentProps, createContext, use, useId, useState } from 'react'

import { Field as FieldAtom } from '@portflow/design-system/atoms/field'

import { useFieldSetDisabled } from './field-set'

/**
 * The ids that tie the label, the input, the unit, the description and the error of one
 * field together.
 */
type FieldIds = { input: string; label: string; unit: string; description: string; error: string }

const FieldIdsContext = createContext<FieldIds | null>(null)

/** The ids of the field around the part that calls it. */
export function useFieldIds(): FieldIds {
  const ids = use(FieldIdsContext)
  if (ids === null) {
    throw new Error('A part of a field is rendered outside its <field.Field>')
  }

  return ids
}

const FieldDisabledContext = createContext(false)

/** Whether the field around the part that calls it is disabled. */
export function useFieldDisabled(): boolean {
  return use(FieldDisabledContext)
}

/** Whether the field shows a description, which its input then names as described by. */
type FieldDescription = { shown: boolean; setShown: (shown: boolean) => void }

const FieldDescriptionContext = createContext<FieldDescription>({
  shown: false,
  setShown: () => {},
})

/** Whether the field around the part that calls it shows a description, and its setter. */
export function useFieldDescription(): FieldDescription {
  return use(FieldDescriptionContext)
}

/** Whether the field shows a unit beside its value, which its input then names as described by. */
type FieldUnit = { shown: boolean; setShown: (shown: boolean) => void }

const FieldUnitContext = createContext<FieldUnit>({ shown: false, setShown: () => {} })

/** Whether the field around the part that calls it shows a unit, and its setter. */
export function useFieldUnit(): FieldUnit {
  return use(FieldUnitContext)
}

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
