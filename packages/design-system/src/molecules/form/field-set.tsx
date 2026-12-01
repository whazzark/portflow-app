import { type ComponentProps, createContext, use, useEffect, useId, useState } from 'react'

import {
  FieldDescription as FieldDescriptionAtom,
  FieldSet as FieldSetAtom,
} from '@portflow/design-system/atoms/field'

/** The id of the description of a set of fields, and whether it is shown. */
type FieldSetDescriptionState = { id: string; setShown: (shown: boolean) => void }

const FieldSetDescriptionContext = createContext<FieldSetDescriptionState | null>(null)

const FieldSetDisabledContext = createContext(false)

/** Whether a set of fields around the part that calls it is disabled. */
export function useFieldSetDisabled(): boolean {
  return use(FieldSetDisabledContext)
}

type FieldSetProps = ComponentProps<typeof FieldSetAtom>

/**
 * A set of fields, on the field atom: a `fieldset`, named by its `form.Legend`. While it
 * holds a `form.Description`, it names it as described by. Disabled, it disables every
 * control inside, and tells each of its fields, which dim their labels.
 */
export function FieldSet(props: FieldSetProps) {
  const parentDisabled = useFieldSetDisabled()
  const id = `${useId()}-description`
  const [shown, setShown] = useState(false)

  return (
    <FieldSetDescriptionContext value={{ id, setShown }}>
      <FieldSetDisabledContext value={parentDisabled || props.disabled === true}>
        <FieldSetAtom aria-describedby={shown ? id : undefined} {...props} />
      </FieldSetDisabledContext>
    </FieldSetDescriptionContext>
  )
}

type FieldSetDescriptionProps = Omit<ComponentProps<typeof FieldDescriptionAtom>, 'id'>

/** What a set of fields is about, under its legend: the set names it as described by. */
export function FieldSetDescription(props: FieldSetDescriptionProps) {
  const description = use(FieldSetDescriptionContext)
  if (description === null) {
    throw new Error('A <form.Description> is rendered outside its <form.FieldSet>')
  }
  const { id, setShown } = description

  // Synchronises the fieldset, rendered around this part, with this part being shown.
  useEffect(() => {
    setShown(true)

    return () => {
      setShown(false)
    }
  }, [setShown])

  return <FieldDescriptionAtom id={id} {...props} />
}
