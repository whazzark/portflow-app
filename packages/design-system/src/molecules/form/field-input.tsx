import type { ComponentProps } from 'react'

import { Input } from '@portflow/design-system/atoms/input'
import { cn } from '@portflow/design-system/lib/utils'

import { useFieldContext } from './contexts'
import { clearServerError, useControlState } from './control'

type FieldInputProps = Omit<ComponentProps<typeof Input>, 'value' | 'onChange' | 'onBlur'>

// The input atom bound to the field: its value, its focus, and the error it shows. A
// disabled field disables it, whatever its own `disabled`; an enabled field leaves it to
// its own `disabled`.
function FieldInput({ className, disabled, ...props }: FieldInputProps) {
  const field = useFieldContext<string>()
  const control = useControlState(disabled)

  return (
    <Input
      name={field.name}
      value={field.state.value}
      onBlur={field.handleBlur}
      onChange={(event) => {
        clearServerError(field)
        field.handleChange(event.target.value)
      }}
      className={className}
      {...control}
      {...props}
    />
  )
}

/** An input of text. Its value is the text the user types. */
export function TextInput(props: FieldInputProps) {
  return <FieldInput type="text" {...props} />
}

/**
 * An input of a number, with the decimal keyboard on a touch screen, its figures in
 * columns (`tabular-nums`), aligned left as any input. Its value stays the text the user
 * types: the schema of the form reads the number from it.
 */
export function NumberInput({ className, ...props }: FieldInputProps) {
  return (
    <FieldInput
      type="text"
      inputMode="decimal"
      autoComplete="off"
      className={cn('tabular-nums', className)}
      {...props}
    />
  )
}
