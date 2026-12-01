import { type ComponentProps, type FocusEvent, useId } from 'react'

import {
  Field as FieldAtom,
  FieldContent,
  FieldLabel as FieldLabelAtom,
} from '@portflow/design-system/atoms/field'
import { RadioGroup, RadioGroupItem } from '@portflow/design-system/atoms/radio-group'

import { useFieldContext } from './contexts'
import { clearServerError, useControlState } from './control'
import { useFieldIds } from './field'
import { OptionContext } from './option'

type FieldRadioGroupProps = Omit<
  ComponentProps<typeof RadioGroup>,
  'value' | 'defaultValue' | 'onValueChange' | 'onBlur'
>

/**
 * The radio group atom bound to the field: its value is the value of the choice taken,
 * empty while none is. It is named by the label of the field; moving between its choices
 * is not leaving it, so it shows its error once the focus leaves the whole group.
 */
export function FieldRadioGroup({ disabled, ...props }: FieldRadioGroupProps) {
  const field = useFieldContext<string>()
  const { label } = useFieldIds()
  const control = useControlState(disabled)

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) {
      return
    }
    field.handleBlur()
  }

  return (
    <RadioGroup
      name={field.name}
      value={field.state.value}
      onValueChange={(value) => {
        clearServerError(field)
        field.handleChange(value)
      }}
      onBlur={handleBlur}
      aria-labelledby={label}
      {...control}
      {...props}
    />
  )
}

type FieldRadioProps = Omit<ComponentProps<typeof RadioGroupItem>, 'id'>

/** One choice of a `field.RadioGroup`: its circle, and its label beside it. */
export function FieldRadio({ children, className, ...props }: FieldRadioProps) {
  const id = useId()

  return (
    <FieldAtom orientation="horizontal" className={className}>
      <RadioGroupItem id={id} {...props} />
      <FieldLabelAtom htmlFor={id}>{children}</FieldLabelAtom>
    </FieldAtom>
  )
}

/**
 * One choice of a `field.RadioGroup` in a card: its circle beside its `field.Title` and
 * `field.Description`, which name it. The card takes the primary once chosen.
 */
export function FieldRadioCard({ children, className, ...props }: FieldRadioProps) {
  const id = useId()

  return (
    <OptionContext value>
      <FieldLabelAtom htmlFor={id} className={className}>
        <FieldAtom orientation="horizontal">
          <RadioGroupItem id={id} {...props} />
          <FieldContent>{children}</FieldContent>
        </FieldAtom>
      </FieldLabelAtom>
    </OptionContext>
  )
}
