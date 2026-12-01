import { createContext, use } from 'react'

/** Set by `form.FieldSet`: whether it, or a set of fields around it, is disabled. */
export const FieldSetDisabledContext = createContext(false)

/** Whether a set of fields around the part that calls it is disabled. */
export function useFieldSetDisabled(): boolean {
  return use(FieldSetDisabledContext)
}
