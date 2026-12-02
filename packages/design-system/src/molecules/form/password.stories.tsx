import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect } from 'react'
import { z } from 'zod'

import { useAppForm } from '@portflow/design-system/molecules/form/use-app-form'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

// The labels and values are examples: the labels of a screen come from its approved
// mock-up, and the password is invented.
const schema = z.object({ password: z.string().min(1, 'Enter your password') })

type PasswordValues = z.input<typeof schema>

type PasswordFormProps = Readonly<{
  /** The name of the form, for the story that uses it alone: a named form is a landmark. */
  label?: string
  values?: PasswordValues
  disabled?: boolean
  readOnly?: boolean
  /** Describes the field: what it asks for, under its input. */
  described?: boolean
  /** Story only: shows the password once drawn, without a click on its button. */
  defaultShown?: boolean
  /** Story only: submits the form once shown, to draw its error without a click. */
  submitted?: boolean
}>

function PasswordForm({
  label,
  values = { password: '' },
  disabled = false,
  readOnly = false,
  described = false,
  defaultShown = false,
  submitted = false,
}: PasswordFormProps) {
  const form = useAppForm({
    defaultValues: values,
    validators: { onDynamic: schema },
    onSubmit: () => {},
  })

  // Synchronises the story with a click it does not make: submitting is outside React.
  useEffect(() => {
    if (submitted) {
      void form.handleSubmit()
    }
  }, [form, submitted])

  return (
    <form.AppForm>
      <form.Form aria-label={label} className="max-w-sm">
        <form.AppField name="password">
          {(field) => (
            <field.Field disabled={disabled}>
              <field.Label>Password</field.Label>
              <field.PasswordGroup defaultShown={defaultShown}>
                <field.PasswordInput autoComplete="off" readOnly={readOnly} />
                <field.PasswordToggle showLabel="Show password" hideLabel="Hide password" />
              </field.PasswordGroup>
              {described ? (
                <field.Description>The one given to you at the office.</field.Description>
              ) : null}
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
      </form.Form>
    </form.AppForm>
  )
}

type StateProps = Readonly<{ caption: string } & PasswordFormProps>

/** One state of the field, under the caption that names it. */
function State({ caption, ...props }: StateProps) {
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-caption text-text-muted">{caption}</figcaption>
      <PasswordForm {...props} />
    </figure>
  )
}

const TYPED: PasswordValues = { password: 'harbour-crane-42' }

const LONG: PasswordValues = {
  password: 'harbour-crane-42-north-quay-empty-hopper-grey-silo-slow-conveyor',
}

/** Every state of the password field. */
function AllStates() {
  return (
    <div className="flex flex-col gap-8">
      <State caption="Empty" />
      <State caption="Typed: hidden, its button shows it" values={TYPED} />
      <State caption="Shown: its button hides it" values={TYPED} defaultShown />
      <State
        caption="Shown, longer than its input: it stops before the button"
        values={LONG}
        defaultShown
      />
      <State
        caption="Submitted empty, described: its description, then its error"
        described
        submitted
      />
      <State caption="Read-only: it can be shown" values={TYPED} readOnly />
      <State caption="Disabled: the group dims, its button with it" values={TYPED} disabled />
    </div>
  )
}

const meta = {
  title: 'Molecules/Form password',
  component: PasswordForm,
  // The stories show every state themselves: no control would change them.
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof PasswordForm>

export default meta
type Story = StoryObj<typeof meta>

/**
 * Every state of a password in each theme, on the page and on a surface. Tab to an input,
 * then to its button, to see the focus ring of each; hover the button to see its icon
 * darken. The field takes at most 384px (`max-w-sm`): at a phone width it fills its panel.
 */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <AllStates />
      <ThemeMatrixSurface>
        <AllStates />
      </ThemeMatrixSurface>
    </ThemeMatrix>
  ),
}

/**
 * The real field, in the theme of the toolbar: type a password, then press its button with
 * the mouse (the focus stays in the input) or with Tab, then Enter or Space. Its error waits
 * until the focus leaves the input and its button.
 */
export const ShowAndHide: Story = {
  render: () => <PasswordForm label="Password" />,
}
