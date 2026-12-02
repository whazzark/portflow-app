import { type ComponentProps, useEffect } from 'react'

import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
} from '@portflow/design-system/atoms/input-group'

import { useFieldContext } from './contexts'
import { useFieldIds } from './field-ids-context'
import { useFieldUnit } from './field-unit-context'
import { InInputGroupContext, useInInputGroup } from './in-input-group-context'

type FieldInputGroupProps = ComponentProps<typeof InputGroup>

/**
 * The input group atom around the input of the field: the caller puts its
 * `field.NumberInput` (or `field.TextInput`) and its `field.Unit` inside. The group draws
 * the control; the input inside draws none of its own. The field is left when the focus
 * leaves the group: moving from the input to a button of the group does not check it.
 */
export function FieldInputGroup({ onBlur, ...props }: FieldInputGroupProps) {
  const field = useFieldContext<unknown>()

  return (
    <InInputGroupContext value={true}>
      <InputGroup
        onBlur={(event) => {
          onBlur?.(event)
          if (!event.currentTarget.contains(event.relatedTarget)) {
            field.handleBlur()
          }
        }}
        {...props}
      />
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
