import type { ComponentProps } from 'react'

import { Checkbox } from '@portflow/design-system/atoms/checkbox'

import { useFieldContext } from './contexts'
import { clearServerError, useControlState } from './control'

type FieldCheckboxProps = Omit<
  ComponentProps<typeof Checkbox>,
  'checked' | 'defaultChecked' | 'onCheckedChange' | 'onBlur'
>

/**
 * The checkbox atom bound to the field: its value is a boolean, checked or not. Its label
 * goes beside it, in a horizontal `field.Field`.
 */
export function FieldCheckbox({ disabled, ...props }: FieldCheckboxProps) {
  const field = useFieldContext<boolean>()
  const control = useControlState(disabled)

  return (
    <Checkbox
      name={field.name}
      checked={field.state.value}
      onCheckedChange={(checked) => {
        clearServerError(field)
        field.handleChange(checked === true)
      }}
      onBlur={field.handleBlur}
      {...control}
      {...props}
    />
  )
}
