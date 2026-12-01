import type { AnyFieldApi } from '@tanstack/react-form'

/**
 * An error the server set on a field is about the value it was sent: it goes away as soon
 * as the value changes.
 */
export function clearServerError(field: AnyFieldApi) {
  if (field.state.meta.errorMap.onServer === undefined) {
    return
  }

  field.setMeta((meta) => ({ ...meta, errorMap: { ...meta.errorMap, onServer: undefined } }))
}
