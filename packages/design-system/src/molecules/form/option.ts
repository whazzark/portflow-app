import { createContext, use } from 'react'

/** One choice of a field (`field.Radio`, `field.RadioCard`): the id of its control. */
type Option = { id: string }

/** Set inside one choice of a field: its label and its description are that choice's. */
export const OptionContext = createContext<Option | null>(null)

/** The choice around the part that calls it, if any. */
export function useOption(): Option | null {
  return use(OptionContext)
}
