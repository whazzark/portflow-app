import { createContext, use } from 'react'

/** Set by `field.InputGroup`: the input inside sits in a group. */
export const InInputGroupContext = createContext(false)

/** Whether the input that calls it sits in a `field.InputGroup`, which draws its control. */
export function useInInputGroup(): boolean {
  return use(InInputGroupContext)
}
