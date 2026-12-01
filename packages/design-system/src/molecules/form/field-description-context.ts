import { createContext, use } from 'react'

/** Whether the field shows a description, which its input then names as described by. */
type FieldDescription = { shown: boolean; setShown: (shown: boolean) => void }

/** Set by `field.Field`: whether it shows a description, and its setter. */
export const FieldDescriptionContext = createContext<FieldDescription>({
  shown: false,
  setShown: () => {},
})

/** Whether the field around the part that calls it shows a description, and its setter. */
export function useFieldDescription(): FieldDescription {
  return use(FieldDescriptionContext)
}
