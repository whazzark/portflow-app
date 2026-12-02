import type { ComponentProps } from 'react'

import { Input } from '@portflow/design-system/atoms/input'
import { InputGroupInput } from '@portflow/design-system/atoms/input-group'
import { cn } from '@portflow/design-system/lib/utils'

import { clearServerError } from './clear-server-error'
import { useFieldContext } from './contexts'
import { useInInputGroup } from './in-input-group-context'
import { useControlState } from './use-control-state'

type FieldInputProps = Omit<ComponentProps<typeof Input>, 'value' | 'onChange' | 'onBlur'>

// The input atom bound to the field: its value, its focus, and the error it shows. A
// disabled field disables it, whatever its own `disabled`; an enabled field leaves it to
// its own `disabled`. In a `field.InputGroup`, it is the input of the group, which draws
// the control and says when the field is left.
function FieldInput({ className, disabled, ...props }: FieldInputProps) {
  const field = useFieldContext<string>()
  const control = useControlState(disabled)
  const inInputGroup = useInInputGroup()
  const Control = inInputGroup ? InputGroupInput : Input

  return (
    <Control
      name={field.name}
      value={field.state.value}
      onBlur={inInputGroup ? undefined : field.handleBlur}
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
 * types: the schema of the form reads the number from it. In a `field.InputGroup`, it
 * takes the `field.Unit` the screen gives after its value.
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

/**
 * An input of a time, typed with the keyboard, its figures in columns. Its value is the
 * time as the input gives it, `HH:mm` on 24 hours whatever the browser shows, with no time
 * zone; the empty string while it is not whole. The clock button of the browser is hidden,
 * as the shadcn/ui date and time picker hides it: its list does not take the tokens.
 */
export function TimeInput({ className, ...props }: FieldInputProps) {
  return (
    <FieldInput
      type="time"
      className={cn(
        'appearance-none tabular-nums [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none',
        className,
      )}
      {...props}
    />
  )
}
