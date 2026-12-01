import type { AnyFieldApi } from '@tanstack/react-form'

import { useFieldDescription } from './field-description-context'
import { useFieldDisabled } from './field-disabled-context'
import { useFieldIds } from './field-ids-context'
import { useFieldUnit } from './field-unit-context'
import { useShownError } from './shown-error'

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

/** What a control of the field says to assistive technologies, and whether it is disabled. */
type ControlState = {
  id: string
  'aria-invalid': true | undefined
  'aria-describedby': string | undefined
  disabled: boolean
}

/**
 * The state every control of a field shares: its id, its error (`aria-invalid`), what
 * describes it (its unit first, then the description, then the error: what the value is
 * counted in, what the field asks for, then what is wrong) and the disabled state of its
 * field, or its own.
 */
export function useControlState(ownDisabled: boolean | undefined): ControlState {
  const ids = useFieldIds()
  const fieldDisabled = useFieldDisabled()
  const error = useShownError()
  const description = useFieldDescription()
  const unit = useFieldUnit()
  const describedBy = [
    unit.shown ? ids.unit : undefined,
    description.shown ? ids.description : undefined,
    error === undefined ? undefined : ids.error,
  ].filter((id) => id !== undefined)

  return {
    id: ids.input,
    'aria-invalid': error !== undefined || undefined,
    'aria-describedby': describedBy.length === 0 ? undefined : describedBy.join(' '),
    disabled: fieldDisabled || ownDisabled === true,
  }
}
