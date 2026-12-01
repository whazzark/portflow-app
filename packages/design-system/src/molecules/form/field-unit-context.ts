import { createContext, use } from 'react'

/** Whether the field shows a unit beside its value, which its input then names as described by. */
type FieldUnit = { shown: boolean; setShown: (shown: boolean) => void }

/** Set by `field.Field`: whether it shows a unit, and its setter. */
export const FieldUnitContext = createContext<FieldUnit>({ shown: false, setShown: () => {} })

/** Whether the field around the part that calls it shows a unit, and its setter. */
export function useFieldUnit(): FieldUnit {
  return use(FieldUnitContext)
}
