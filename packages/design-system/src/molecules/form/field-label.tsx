import type { ComponentProps } from 'react'

import { Label } from '@portflow/design-system/atoms/label'

import { useFieldDisabled, useFieldIds } from './field'

type FieldLabelProps = ComponentProps<typeof Label>

/**
 * The label of the field, bound to its input. It sits before the input, so CSS cannot
 * see a disabled one: it dims when its field is disabled (`data-disabled`, absent
 * otherwise).
 */
export function FieldLabel(props: FieldLabelProps) {
  const { input } = useFieldIds()
  const disabled = useFieldDisabled()

  return <Label htmlFor={input} data-disabled={disabled ? '' : undefined} {...props} />
}
