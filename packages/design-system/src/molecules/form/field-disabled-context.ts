import { createContext, use } from 'react'

/** Set by `field.Field`: whether it is disabled. */
export const FieldDisabledContext = createContext(false)

/** Whether the field around the part that calls it is disabled. */
export function useFieldDisabled(): boolean {
  return use(FieldDisabledContext)
}
