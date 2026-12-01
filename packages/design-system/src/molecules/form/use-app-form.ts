import { createFormHook } from '@tanstack/react-form'

import {
  FieldContent,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
} from '@portflow/design-system/atoms/field'

import { fieldContext, formContext } from './contexts'
import { Field } from './field'
import { FieldDescription } from './field-description'
import { FieldError } from './field-error'
import { NumberInput, TextInput } from './field-input'
import { FieldLabel } from './field-label'
import { FieldSet, FieldSetDescription } from './field-set'
import { Form } from './form'
import { SubmitButton } from './submit-button'
import { formValidationLogic } from './validation-logic'

// The forms of the app (ADR 0021): TanStack Form bound once to the atoms. Each part of
// a form is a file of this folder; this one assembles them.

const { useAppForm: useBaseAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {
    Field,
    Label: FieldLabel,
    Content: FieldContent,
    Description: FieldDescription,
    TextInput,
    NumberInput,
    Error: FieldError,
  },
  formComponents: {
    Form,
    FieldSet,
    Legend: FieldLegend,
    Description: FieldSetDescription,
    Group: FieldGroup,
    Separator: FieldSeparator,
    SubmitButton,
  },
})

/**
 * The form of a screen: `form.AppForm`, `form.Form`, `form.AppField` with the field
 * family (`Field`, `Label`, `Content`, `Description`, `TextInput`, `NumberInput`,
 * `Error`), the layout of the form (`form.FieldSet`, `form.Legend`,
 * `form.Description`, `form.Group`, `form.Separator`), `form.SubmitButton`.
 * Its schema goes in `validators.onDynamic`; when it runs is decided here, never by a
 * screen.
 */
export const useAppForm: typeof useBaseAppForm = (options) =>
  useBaseAppForm({ ...options, validationLogic: formValidationLogic })
