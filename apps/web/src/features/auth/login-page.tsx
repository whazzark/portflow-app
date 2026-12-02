import { useNavigate } from '@tanstack/react-router'
import { useRef } from 'react'

import { useAppForm } from '@portflow/design-system/molecules/form/use-app-form'

import { showSubmitError } from '@/shared/form/submit-error'

import { logIn } from './api/log-in'
import { LOGIN_LABELS } from './constants'
import { loginFieldOf, loginSchema, type LoginValues, toLoginBody } from './model/login-form'

/** The login page: a user proves who they are with their user email and their password. */
export function LoginPage() {
  const navigate = useNavigate()
  const passwordRef = useRef<HTMLInputElement>(null)
  const form = useAppForm({
    defaultValues: { email: '', password: '' } satisfies LoginValues,
    validators: { onDynamic: loginSchema },
    // Submitting checks the values again. Without it, the first Enter in the password is refused
    // on the error it had, not shown, when the email lost the focus.
    canSubmitWhenInvalid: true,
    onSubmit: async ({ value, formApi }) => {
      try {
        await logIn(toLoginBody(value))
      } catch (error) {
        // The focus moves before the password is cleared: leaving the email checks the whole
        // form, which would ask for the password.
        passwordRef.current?.focus()
        formApi.resetField('password')
        showSubmitError(formApi, error, loginFieldOf)

        return
      }

      // The form forgets the password now, not when the next page is ready.
      formApi.resetField('password')
      await navigate({ to: '/' })
    },
  })

  return (
    <form.AppForm>
      <form.Form>
        <form.AppField name="email">
          {(field) => (
            <field.Field>
              <field.Label>{LOGIN_LABELS.email}</field.Label>
              {/* oxlint-disable-next-line jsx-a11y/no-autofocus -- the spec asks for it: the form is all this page holds, and its title stands above in the frame */}
              <field.TextInput type="email" autoComplete="username" autoFocus />
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
        <form.AppField name="password">
          {(field) => (
            <field.Field>
              <field.Label>{LOGIN_LABELS.password}</field.Label>
              <field.PasswordGroup>
                <field.PasswordInput ref={passwordRef} autoComplete="current-password" />
                <field.PasswordToggle
                  showLabel={LOGIN_LABELS.showPassword}
                  hideLabel={LOGIN_LABELS.hidePassword}
                />
              </field.PasswordGroup>
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
        <form.SubmitButton className="self-stretch">{LOGIN_LABELS.submit}</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}
