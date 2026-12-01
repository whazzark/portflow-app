import { createContext, use } from 'react'

/** The prefix of the ids of the detail rows of one table body. */
export const DetailIdPrefixContext = createContext<string | null>(null)

/**
 * The id of the detail row of a row, which its expand button controls. The id of a row
 * comes from the screen and may hold spaces: it is encoded, so that the id is one token.
 */
export function useDetailId(rowId: string): string {
  const prefix = use(DetailIdPrefixContext)
  if (prefix === null) {
    throw new Error('A row of a data table is rendered outside its <table.Body>')
  }

  return `${prefix}-detail-${encodeURIComponent(rowId)}`
}
