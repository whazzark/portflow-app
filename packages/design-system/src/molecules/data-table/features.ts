import {
  createSortedRowModel,
  rowExpandingFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
} from '@tanstack/react-table'

/**
 * What a data table can do (ADR 0023): sort its rows, on the client unless the screen
 * sorts them on the server (`manualSorting`), open the detail of a row, and select rows.
 * The sorting functions are those `'auto'` picks by the type of a value.
 */
export const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
  rowExpandingFeature,
  rowSelectionFeature,
})

export type DataTableFeatures = typeof dataTableFeatures
