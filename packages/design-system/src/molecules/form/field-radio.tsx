import { type ComponentProps, type FocusEvent, useId } from 'react'

import {
  Field as FieldAtom,
  FieldLabel as FieldLabelAtom,
} from '@portflow/design-system/atoms/field'
import { RadioGroup, RadioGroupItem } from '@portflow/design-system/atoms/radio-group'

import { clearServerError } from './clear-server-error'
import { useFieldContext } from './contexts'
import { useFieldIds } from './field-ids-context'
import { OptionContext, useOption } from './option-context'
import { useControlState } from './use-control-state'

type FieldRadioGroupProps = Omit<
  ComponentProps<typeof RadioGroup>,
  'value' | 'defaultValue' | 'onValueChange' | 'onBlur' | 'name'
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

type FieldRadioProps = Omit<ComponentProps<typeof FieldAtom>, 'orientation'>

/**
 * One choice of a `field.RadioGroup`, on a horizontal field: the caller puts its
 * `field.RadioItem` and its `field.Label` inside, which this choice ties together.
 */
export function FieldRadio(props: FieldRadioProps) {
  const id = useId()

  return (
    <OptionContext value={{ id }}>
      <FieldAtom orientation="horizontal" {...props} />
    </OptionContext>
  )
}

type FieldRadioCardProps = ComponentProps<typeof FieldLabelAtom>

/**
 * One choice of a `field.RadioGroup` in a card: a label that wraps a horizontal field. The
 * caller puts its `field.RadioItem` and a `field.Content` (`field.Title`,
 * `field.Description`) inside, which name it. The card takes the primary once chosen.
 */
export function FieldRadioCard({ children, ...props }: FieldRadioCardProps) {
  const id = useId()

  return (
    <OptionContext value={{ id }}>
      <FieldLabelAtom htmlFor={id} {...props}>
        <FieldAtom orientation="horizontal">{children}</FieldAtom>
      </FieldLabelAtom>
    </OptionContext>
  )
}

type FieldRadioItemProps = Omit<ComponentProps<typeof RadioGroupItem>, 'id'>

/** The circle of one choice, the radio group item atom, tied to the label of its choice. */
export function FieldRadioItem(props: FieldRadioItemProps) {
  const option = useOption()
  if (option === null) {
    throw new Error(
      'A <field.RadioItem> is rendered outside its <field.Radio> or <field.RadioCard>',
    )
  }

  return <RadioGroupItem id={option.id} {...props} />
}
