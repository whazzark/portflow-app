import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { z } from 'zod'

import { useAppForm } from '@portflow/design-system/molecules/form/use-app-form'

// A form of the tests: its labels and values are examples, not those of the product.
const schema = z.object({ password: z.string().min(1, 'Enter a password') })

type Values = z.input<typeof schema>

/** What the test reads of the form when it is submitted. */
type SubmittedForm = {
  value: Values
  formApi: { setErrorMap: (map: object) => void }
}

type SubmitHandler = (form: SubmittedForm) => unknown

type PasswordFormProps = Readonly<{
  onSubmit?: SubmitHandler
  password?: string
  disabled?: boolean
  readOnly?: boolean
  described?: boolean
}>

function PasswordForm({
  onSubmit = () => {},
  password = '',
  disabled = false,
  readOnly = false,
  described = false,
}: PasswordFormProps) {
  const form = useAppForm({
    defaultValues: { password } satisfies Values,
    validators: { onDynamic: schema },
    onSubmit: (submitted) => onSubmit(submitted as unknown as SubmittedForm),
  })

  return (
    <form.AppForm>
      <form.Form aria-label="Account">
        <form.AppField name="password">
          {(field) => (
            <field.Field disabled={disabled}>
              <field.Label>Password</field.Label>
              <field.PasswordGroup>
                <field.PasswordInput autoComplete="current-password" readOnly={readOnly} />
                <field.PasswordToggle showLabel="Show password" hideLabel="Hide password" />
              </field.PasswordGroup>
              {described ? <field.Description>As you received it.</field.Description> : null}
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}

/** The input has no role while it hides the password: it is found by its label. */
function passwordInput(): HTMLElement {
  return screen.getByLabelText('Password')
}

/** The one button of the field, whatever its name is now. */
function toggle(): HTMLElement {
  return screen.getByRole('button', { name: /password$/ })
}

test('a password is hidden at first, with the autocomplete the screen gives', () => {
  render(<PasswordForm />)

  expect(passwordInput()).toHaveAttribute('type', 'password')
  expect(passwordInput()).toHaveAttribute('autocomplete', 'current-password')
  expect(passwordInput()).toHaveAttribute('name', 'password')
  expect(passwordInput()).toHaveAttribute('data-slot', 'input-group-control')
})

test('a click shows the password, the next one hides it, its value kept and nothing sent', async () => {
  const user = userEvent.setup()
  const onSubmit = vi.fn<SubmitHandler>()
  render(<PasswordForm onSubmit={onSubmit} />)
  await user.type(passwordInput(), ' harbour crane ')

  await user.click(screen.getByRole('button', { name: 'Show password' }))
  expect(passwordInput()).toHaveAttribute('type', 'text')
  expect(passwordInput()).toHaveValue(' harbour crane ')

  await user.click(screen.getByRole('button', { name: 'Hide password' }))
  expect(passwordInput()).toHaveAttribute('type', 'password')
  expect(passwordInput()).toHaveValue(' harbour crane ')
  expect(onSubmit).not.toHaveBeenCalled()
})

test('the keyboard reaches the button after the input, and shows then hides the password', async () => {
  const user = userEvent.setup()
  const onSubmit = vi.fn<SubmitHandler>()
  render(<PasswordForm password="harbour-crane" onSubmit={onSubmit} />)

  await user.tab()
  expect(passwordInput()).toHaveFocus()
  await user.tab()
  expect(toggle()).toHaveFocus()
  await user.keyboard('{Enter}')
  expect(passwordInput()).toHaveAttribute('type', 'text')
  expect(toggle()).toHaveFocus()
  await user.keyboard(' ')
  expect(passwordInput()).toHaveAttribute('type', 'password')

  expect(passwordInput()).toHaveValue('harbour-crane')
  expect(onSubmit).not.toHaveBeenCalled()
  await user.tab()
  expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus()
})

// The name says the action and changes with it: a pressed state beside it would say the
// opposite ("Hide password, pressed").
test('the name of the button says what it will do, with no pressed state beside it', async () => {
  const user = userEvent.setup()
  render(<PasswordForm />)

  expect(toggle()).toHaveAccessibleName('Show password')
  await user.click(toggle())
  expect(toggle()).toHaveAccessibleName('Hide password')
  expect(toggle()).not.toHaveAttribute('aria-pressed')
  await user.click(toggle())
  expect(toggle()).toHaveAccessibleName('Show password')
})

// The mouse does not take the focus from the input: the user goes on typing where they were.
test('a click on the button keeps the focus in the input', async () => {
  const user = userEvent.setup()
  render(<PasswordForm />)

  await user.type(passwordInput(), 'harbour')
  await user.click(toggle())
  expect(passwordInput()).toHaveFocus()
  await user.keyboard('-crane')

  expect(passwordInput()).toHaveValue('harbour-crane')
})

test('moving from the input to its button does not leave the field: its error waits', async () => {
  const user = userEvent.setup()
  render(<PasswordForm />)

  await user.click(passwordInput())
  await user.tab()
  expect(toggle()).toHaveFocus()
  expect(passwordInput()).toBeValid()
  expect(passwordInput()).not.toHaveAccessibleDescription()

  await user.tab()
  expect(passwordInput()).toBeInvalid()
  expect(passwordInput()).toHaveAccessibleDescription('Enter a password')
})

test('the error stays tied to the input, after the description, shown or hidden', async () => {
  const user = userEvent.setup()
  const onSubmit = vi.fn<SubmitHandler>()
  render(<PasswordForm described onSubmit={onSubmit} />)

  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(passwordInput()).toBeInvalid()
  expect(passwordInput()).toHaveAccessibleDescription('As you received it. Enter a password')

  await user.click(toggle())
  expect(passwordInput()).toHaveAttribute('type', 'text')
  expect(passwordInput()).toBeInvalid()
  expect(passwordInput()).toHaveAccessibleDescription('As you received it. Enter a password')
  expect(onSubmit).not.toHaveBeenCalled()

  await user.type(passwordInput(), 'h')
  expect(passwordInput()).toBeValid()
  expect(passwordInput()).toHaveAccessibleDescription('As you received it.')
})

test('an error of the server on a password stays while it is shown, and goes when it changes', async () => {
  const user = userEvent.setup()
  render(
    <PasswordForm
      password="harbour"
      onSubmit={({ formApi }) => {
        formApi.setErrorMap({ onServer: { fields: { password: 'Too short' } } })
      }}
    />,
  )

  await user.click(screen.getByRole('button', { name: 'Save' }))
  await vi.waitFor(() => expect(passwordInput()).toHaveAccessibleDescription('Too short'))
  await user.click(toggle())
  expect(passwordInput()).toHaveAccessibleDescription('Too short')
  await user.type(passwordInput(), '-crane')

  expect(passwordInput()).toBeValid()
})

test('a disabled field disables its password and its button, and dims its label', async () => {
  const user = userEvent.setup()
  render(<PasswordForm password="harbour-crane" disabled />)

  expect(passwordInput()).toBeDisabled()
  expect(toggle()).toBeDisabled()
  expect(screen.getByText('Password')).toHaveAttribute('data-disabled')
  await user.tab()
  expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus()
})

test('a read-only password can be shown, not changed', async () => {
  const user = userEvent.setup()
  render(<PasswordForm password="harbour-crane" readOnly />)

  await user.click(toggle())
  await user.type(passwordInput(), '-42')

  expect(passwordInput()).toHaveAttribute('type', 'text')
  expect(passwordInput()).toHaveAttribute('readonly')
  expect(passwordInput()).toHaveValue('harbour-crane')
})

// Shown, it is a text for the browser: it must not send it to a spelling service, nor
// correct it. Edge draws a button of its own in a password: ours is the only one.
test('the browser neither checks, corrects nor reveals the password by itself', async () => {
  const user = userEvent.setup()
  render(<PasswordForm />)

  await user.click(toggle())
  expect(passwordInput()).toHaveAttribute('spellcheck', 'false')
  expect(passwordInput()).toHaveAttribute('autocapitalize', 'none')
  expect(passwordInput()).toHaveAttribute('autocorrect', 'off')
  expect(passwordInput()).toHaveClass('[&::-ms-reveal]:hidden')
})
