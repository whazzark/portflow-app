import { type ComponentProps, createContext, use, useRef } from 'react'

import { Select, SelectTrigger } from '@portflow/design-system/atoms/select'

import { clearServerError } from './clear-server-error'
import { useFieldContext } from './contexts'
import { useControlState } from './use-control-state'

/** Whether the list of the select is open, which its trigger reads when it loses the focus. */
type SelectOpen = { current: boolean }

const SelectOpenContext = createContext<SelectOpen | null>(null)

type FieldSelectProps = Omit<
  ComponentProps<typeof Select>,
  'value' | 'defaultValue' | 'onValueChange' | 'name'
>

/**
 * The select atom bound to the field: its value is the value of the option taken, empty
 * while none is. The caller composes the parts of the atom inside: `field.SelectTrigger`
 * around a `SelectValue`, then `SelectContent` and its `SelectItem`.
 */
export function FieldSelect({ onOpenChange, disabled, ...props }: FieldSelectProps) {
  const field = useFieldContext<string>()
  const control = useControlState(disabled)
  const open = useRef(false)

  return (
    <SelectOpenContext value={open}>
      <Select
        name={field.name}
        value={field.state.value}
        onValueChange={(value) => {
          clearServerError(field)
          field.handleChange(value)
        }}
        onOpenChange={(next) => {
          open.current = next
          onOpenChange?.(next)
        }}
        disabled={control.disabled}
        {...props}
      />
    </SelectOpenContext>
  )
}

type FieldSelectTriggerProps = Omit<ComponentProps<typeof SelectTrigger>, 'id' | 'onBlur'>

/**
 * The trigger of the select atom bound to the field: its id, its error and what describes
 * it. Opening the list moves the focus into it: that is not leaving the field, so it shows
 * its error only once the focus leaves it with the list closed.
 */
export function FieldSelectTrigger({ disabled, ...props }: FieldSelectTriggerProps) {
  const field = useFieldContext<string>()
  const control = useControlState(disabled)
  const open = use(SelectOpenContext)
  if (open === null) {
    throw new Error('A <field.SelectTrigger> is rendered outside its <field.Select>')
  }

  return (
    <SelectTrigger
      onBlur={() => {
        if (!open.current) {
          field.handleBlur()
        }
      }}
      {...control}
      {...props}
    />
  )
}
