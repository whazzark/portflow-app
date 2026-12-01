import type { ComponentProps } from 'react'

import { Checkbox } from '@portflow/design-system/atoms/checkbox'
import {
  Field as FieldAtom,
  FieldLabel as FieldLabelAtom,
} from '@portflow/design-system/atoms/field'

import { clearServerError } from './clear-server-error'
import { useFieldContext } from './contexts'
import { useFieldIds } from './field-ids-context'
import { OptionContext } from './option-context'
import { useControlState } from './use-control-state'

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

type FieldCheckboxCardProps = ComponentProps<typeof FieldLabelAtom>

/**
 * The checkbox of the field in a card: a label that wraps a horizontal field, bound to the
 * checkbox. The caller puts its `field.Checkbox` and a `field.Content` (`field.Title`,
 * `field.Description`) inside, which name it. The card takes the primary once checked.
 */
export function FieldCheckboxCard({ children, ...props }: FieldCheckboxCardProps) {
  const { input } = useFieldIds()

  return (
    <OptionContext value={{ id: input }}>
      <FieldLabelAtom htmlFor={input} {...props}>
        <FieldAtom orientation="horizontal">{children}</FieldAtom>
      </FieldLabelAtom>
    </OptionContext>
  )
}
