import { type ComponentProps, useEffect } from 'react'

import { FieldDescription as FieldDescriptionAtom } from '@portflow/design-system/atoms/field'

import { useFieldDescription, useFieldIds } from './field'

type FieldDescriptionProps = Omit<ComponentProps<typeof FieldDescriptionAtom>, 'id'>

/**
 * What the field asks for, in words, on the field atom. While it is shown, its input names
 * it as described by, before its error.
 */
export function FieldDescription(props: FieldDescriptionProps) {
  const { description } = useFieldIds()
  const { setShown } = useFieldDescription()

  // Synchronises the input, rendered elsewhere in the field, with this part being shown.
  useEffect(() => {
    setShown(true)

    return () => {
      setShown(false)
    }
  }, [setShown])

  return <FieldDescriptionAtom id={description} {...props} />
}
