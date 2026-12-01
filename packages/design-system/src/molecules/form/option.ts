import { createContext, use } from 'react'

/** Set inside one choice of a field (`field.RadioCard`): its parts describe that choice. */
export const OptionContext = createContext(false)

/** Whether the part that calls it is inside one choice of a field. */
export function useInOption(): boolean {
  return use(OptionContext)
}
