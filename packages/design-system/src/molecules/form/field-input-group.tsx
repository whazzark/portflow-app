import { type ComponentProps, createContext, use, useEffect } from 'react'

import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
} from '@portflow/design-system/atoms/input-group'

import { useFieldIds } from './field-ids-context'
import { useFieldUnit } from './field-unit-context'

const InInputGroupContext = createContext(false)

/** Whether the input that calls it sits in a `field.InputGroup`, which draws its control. */
export function useInInputGroup(): boolean {
  return use(InInputGroupContext)
}

type FieldInputGroupProps = ComponentProps<typeof InputGroup>

/**
 * The input group atom around the input of the field: the caller puts its
 * `field.NumberInput` (or `field.TextInput`) and its `field.Unit` inside. The group draws
 * the control; the input inside draws none of its own.
 */
export function FieldInputGroup(props: FieldInputGroupProps) {
  return (
    <InInputGroupContext value={true}>
      <InputGroup {...props} />
    </InInputGroupContext>
  )
}

type FieldUnitProps = Omit<ComponentProps<typeof InputGroupText>, 'id'>

/**
 * The unit the value is counted in, which the screen gives as its children, after the
 * value. While it is shown, its input names it as described by, first: a screen reader
 * reads it, not only the eye. A screen may give a short unit to the eye and its whole
 * word to a screen reader (`aria-hidden` on the one, `sr-only` on the other).
 */
export function FieldUnit({ className, ...props }: FieldUnitProps) {
  const { unit } = useFieldIds()
  const { setShown } = useFieldUnit()
  const inInputGroup = useInInputGroup()
  if (!inInputGroup) {
    throw new Error('A <field.Unit> is rendered outside its <field.InputGroup>')
  }

  // Synchronises the input, rendered elsewhere in the group, with this part being shown.
  useEffect(() => {
    setShown(true)

    return () => {
      setShown(false)
    }
  }, [setShown])

  return (
    <InputGroupAddon align="inline-end">
      <InputGroupText id={unit} className={className} {...props} />
    </InputGroupAddon>
  )
}
