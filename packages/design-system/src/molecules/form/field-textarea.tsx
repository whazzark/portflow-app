import type { ComponentProps } from 'react'

import { Textarea } from '@portflow/design-system/atoms/textarea'

import { clearServerError } from './clear-server-error'
import { useFieldContext } from './contexts'
import { useControlState } from './use-control-state'

type TextAreaProps = Omit<ComponentProps<typeof Textarea>, 'value' | 'onChange' | 'onBlur'>

/**
 * A text over several lines, as a comment: the textarea atom bound to the field, as an
 * input is (its value, its focus, and the error it shows). Its value is the text the user
 * types, its lines included; Enter adds a line and does not send the form. A disabled
 * field disables it, whatever its own `disabled`.
 */
export function TextArea({ disabled, ...props }: TextAreaProps) {
  const field = useFieldContext<string>()
  const control = useControlState(disabled)

  return (
    <Textarea
      name={field.name}
      value={field.state.value}
      onBlur={field.handleBlur}
      onChange={(event) => {
        clearServerError(field)
        field.handleChange(event.target.value)
      }}
      {...control}
      {...props}
    />
  )
}
