import { createContext, use } from 'react'

/**
 * The ids that tie the label, the input, the unit, the description and the error of one
 * field together.
 */
type FieldIds = { input: string; label: string; unit: string; description: string; error: string }

/** Set by `field.Field`: the ids of its parts. */
export const FieldIdsContext = createContext<FieldIds | null>(null)

/** The ids of the field around the part that calls it. */
export function useFieldIds(): FieldIds {
  const ids = use(FieldIdsContext)
  if (ids === null) {
    throw new Error('A part of a field is rendered outside its <field.Field>')
  }

  return ids
}
