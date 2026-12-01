import { type ComponentProps, createContext, use, useId } from 'react'

import { Field as FieldAtom } from '@portflow/design-system/atoms/field'

/** The ids that tie the label, the input and the error of one field together. */
type FieldIds = { input: string; error: string }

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

type FieldProps = ComponentProps<typeof FieldAtom> & {
  /** Disables the input of the field and dims its label. */
  disabled?: boolean
}

/**
 * One field of a form, on the field atom: its label, its input and its error, one under
 * the other. A disabled one says so to the atom (`data-disabled`).
 */
export function Field({ disabled = false, ...props }: FieldProps) {
  const id = useId()

  return (
    <FieldIdsContext value={{ input: `${id}-input`, error: `${id}-error` }}>
      <FieldDisabledContext value={disabled}>
        <FieldAtom data-disabled={disabled ? 'true' : undefined} {...props} />
      </FieldDisabledContext>
    </FieldIdsContext>
  )
}
