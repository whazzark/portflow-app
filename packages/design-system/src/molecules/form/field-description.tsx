import { type ComponentProps, useEffect } from 'react'

import { FieldDescription as FieldDescriptionAtom } from '@portflow/design-system/atoms/field'

import { useFieldDescription } from './field-description-context'
import { useFieldIds } from './field-ids-context'
import { useOption } from './option-context'

type FieldDescriptionProps = Omit<ComponentProps<typeof FieldDescriptionAtom>, 'id'>

/**
 * What the field asks for, in words, on the field atom. While it is shown, its input names
 * it as described by, before its error. Inside a choice (`field.Radio`, `field.RadioCard`), it describes
 * that choice only, and is part of its name.
 */
export function FieldDescription(props: FieldDescriptionProps) {
  const { description } = useFieldIds()
  const { setShown } = useFieldDescription()
  const inOption = useOption() !== null

  // Synchronises the input, rendered elsewhere in the field, with this part being shown.
  useEffect(() => {
    if (inOption) {
      return undefined
    }
    setShown(true)

    return () => {
      setShown(false)
    }
  }, [inOption, setShown])

  return <FieldDescriptionAtom id={inOption ? undefined : description} {...props} />
}
