import {
  type AnyFieldMeta,
  type AnyFormApi,
  isGlobalFormValidationError,
  isStandardSchemaValidator,
  type StandardSchemaV1,
  type ValidationLogicFn,
} from '@tanstack/react-form'

/** Whether the field shows its errors: once it lost the focus, or the form was submitted. */
export function showsErrors(meta: AnyFieldMeta | undefined, submissionAttempts: number): boolean {
  if (meta === undefined || meta.errors.length === 0) {
    return false
  }

  return meta.isBlurred || submissionAttempts > 0
}

/** What checks the values of a form: its schema, or a function in its place. */
type FormValidator = StandardSchemaV1 | ((props: FormValidatorProps) => unknown)

type FormValidatorProps = Readonly<{ value: unknown; formApi: AnyFormApi }>

/**
 * The validator of the form, kept to the fields that show an error: each takes the error
 * of its value now, or none. A field that shows none takes none: it is checked when it is
 * left.
 */
function checkShownErrors(validator: FormValidator) {
  return (props: FormValidatorProps) => {
    const { formApi } = props
    const { fieldMeta, submissionAttempts } = formApi.state
    const errors = isStandardSchemaValidator(validator)
      ? formApi.parseValuesWithSchema(validator)
      : validator(props)

    if (!isGlobalFormValidationError(errors)) {
      return undefined
    }

    const shown = Object.entries(errors.fields).filter(([name]) =>
      showsErrors(fieldMeta[name], submissionAttempts),
    )

    return shown.length === 0 ? undefined : { fields: Object.fromEntries(shown) }
  }
}

/**
 * When the schema runs (ADR 0021): when a field loses the focus and when the form is
 * submitted, then at each change for the fields that show an error, so that an error stays
 * until its value is valid, and goes away at once. Submitting also clears the errors the
 * server set.
 *
 * At each change, TanStack Form asks twice: for the form, with no `fieldName`, whose
 * validator is the schema, then for the field that changed, with its own validators.
 */
export const formValidationLogic: ValidationLogicFn = ({
  event,
  form,
  validators,
  runValidation,
}) => {
  const schema = {
    fn: event.async ? validators?.onDynamicAsync : validators?.onDynamic,
    cause: 'dynamic' as const,
  }
  const clearServerErrors = { fn: () => undefined, cause: 'server' as const }

  switch (event.type) {
    case 'blur':
      return runValidation({ form, validators: [schema] })
    case 'submit':
      return runValidation({
        form,
        validators: event.async ? [schema] : [schema, clearServerErrors],
      })
    case 'change': {
      if (event.fieldName === undefined) {
        const fn = event.async || !schema.fn ? undefined : checkShownErrors(schema.fn)

        return runValidation({ form, validators: [{ ...schema, fn }] })
      }

      const meta = form.getFieldMeta(event.fieldName)
      const shown = showsErrors(meta, form.state.submissionAttempts)

      return runValidation({ form, validators: shown ? [schema] : [] })
    }
    default:
      return runValidation({ form, validators: [] })
  }
}
