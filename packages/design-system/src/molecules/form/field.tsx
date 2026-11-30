import { type ComponentProps, createContext, use, useId } from 'react'

import { cn } from '@portflow/design-system/lib/utils'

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

type FieldProps = ComponentProps<'div'> & {
  /** Disables the input of the field and dims its label. */
  disabled?: boolean
}

/** One field of a form: its label, its input and its error, one under the other. */
export function Field({ className, disabled = false, ...props }: FieldProps) {
  const id = useId()

  return (
    <FieldIdsContext value={{ input: `${id}-input`, error: `${id}-error` }}>
      <FieldDisabledContext value={disabled}>
        <div className={cn('flex flex-col gap-2', className)} {...props} />
      </FieldDisabledContext>
    </FieldIdsContext>
  )
}
