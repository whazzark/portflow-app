import { type ComponentProps, type ReactNode, useRef } from 'react'

import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
} from '@portflow/design-system/atoms/select'

import { useFieldContext } from './contexts'
import { clearServerError, useControlState } from './control'

type FieldSelectProps = Omit<ComponentProps<typeof SelectTrigger>, 'onBlur' | 'children'> & {
  /** What the select shows while no option is taken. */
  placeholder?: string
  /** Its options: `SelectItem`, `SelectGroup` and `SelectLabel` of the select atom. */
  children: ReactNode
}

/**
 * The select atom bound to the field: its value is the value of the option taken, empty
 * while none is. Opening its list moves the focus into the list: that is not leaving the
 * field, so it shows its error only once the focus leaves it with the list closed.
 */
export function FieldSelect({ placeholder, children, disabled, ...props }: FieldSelectProps) {
  const field = useFieldContext<string>()
  const control = useControlState(disabled)
  const open = useRef(false)

  return (
    <Select
      name={field.name}
      value={field.state.value}
      onValueChange={(value) => {
        clearServerError(field)
        field.handleChange(value)
      }}
      onOpenChange={(next) => {
        open.current = next
      }}
      disabled={control.disabled}
    >
      <SelectTrigger
        onBlur={() => {
          if (!open.current) {
            field.handleBlur()
          }
        }}
        {...control}
        {...props}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>{children}</SelectContent>
    </Select>
  )
}
