import type { ComponentProps, FormEvent } from 'react'

import { FieldGroup } from '@portflow/design-system/atoms/field'

import { useFormContext } from './contexts'

type FormProps = Omit<ComponentProps<'form'>, 'onSubmit'>

/**
 * The form element, its fields and its button stacked by a group of fields. Submitting
 * runs the schema, then the `onSubmit` of the form; the browser does not validate on its
 * own.
 */
export function Form({ children, ...props }: FormProps) {
  const form = useFormContext()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    event.stopPropagation()
    void form.handleSubmit()
  }

  return (
    <form noValidate onSubmit={handleSubmit} {...props}>
      <FieldGroup>{children}</FieldGroup>
    </form>
  )
}
