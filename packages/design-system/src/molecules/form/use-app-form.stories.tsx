import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect } from 'react'
import { z } from 'zod'

import { Toaster } from '@portflow/design-system/atoms/sonner'
import { showSuccessToast } from '@portflow/design-system/atoms/toasts'
import { useAppForm } from '@portflow/design-system/molecules/form/use-app-form'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

// The labels and values are examples: the labels of a screen come from its approved
// mock-up, and the plates and weights are invented.
const schema = z.object({
  truck: z.string().trim().min(1, 'Enter the plate of the truck'),
  tonnage: z
    .string()
    .trim()
    .min(1, 'Enter the gross weight')
    .transform(Number)
    .pipe(z.number({ error: 'Enter a number' }).positive('Enter a weight above zero')),
})

type WeighingValues = z.input<typeof schema>

/** What submitting does once the values are valid: the form API sets the errors of the server. */
type SubmitHandler = (submitted: {
  formApi: { setErrorMap: (map: object) => void }
}) => Promise<void> | void

type WeighingFormProps = Readonly<{
  /** The name of the form, read by assistive technologies. */
  label?: string
  values?: WeighingValues
  /** Disables the truck field: its input, and its label dims. */
  truckDisabled?: boolean
  onSubmit?: SubmitHandler
  /**
   * Story only: submits the form once shown, to draw the state a submit leaves (the
   * errors of the fields, or the button while the form is sent) without a click.
   */
  submitted?: boolean
}>

const EMPTY: WeighingValues = { truck: '', tonnage: '' }

function nothing() {}

/** A form that is never sent: it waits, so that its button stays pending. */
function neverSent(): Promise<void> {
  return new Promise(() => {})
}

/** The server refuses the weight: its error shows under the field, in its own words. */
const refusedByServer: SubmitHandler = ({ formApi }) => {
  formApi.setErrorMap({
    onServer: {
      fields: {
        tonnage:
          'This weight is above the maximum the weighbridge records. Weigh the truck again.',
      },
    },
  })
}

function WeighingForm({
  label = 'Weighing',
  values = EMPTY,
  truckDisabled = false,
  onSubmit = nothing,
  submitted = false,
}: WeighingFormProps) {
  const form = useAppForm({
    defaultValues: values,
    validators: { onDynamic: schema },
    onSubmit,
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
        <form.AppField name="truck">
          {(field) => (
            <field.Field disabled={truckDisabled}>
              <field.Label>Truck</field.Label>
              <field.TextInput />
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
        <form.AppField name="tonnage">
          {(field) => (
            <field.Field>
              <field.Label>Gross weight (t)</field.Label>
              <field.NumberInput />
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
        <form.SubmitButton>Record</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}

type StateProps = Readonly<{ caption: string } & WeighingFormProps>

/** One state of the form, under the caption that names it. */
function State({ caption, ...props }: StateProps) {
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-caption text-text-muted">{caption}</figcaption>
      <WeighingForm {...props} />
    </figure>
  )
}

/** Every state of the form. */
function AllStates() {
  return (
    <div className="flex flex-col gap-8">
      <State caption="Empty" label="Weighing, empty" />
      <State
        caption="Filled"
        label="Weighing, filled"
        values={{ truck: 'XY-000-ZZ', tonnage: '28.4' }}
      />
      <State
        caption="Submitted empty: each field shows its error"
        label="Weighing, with errors"
        submitted
      />
      <State
        caption="Submitted with one invalid field"
        label="Weighing, with one error"
        values={{ truck: 'XY-000-ZZ', tonnage: 'abc' }}
        submitted
      />
      <State
        caption="Refused by the server: a long error wraps under its field"
        label="Weighing, refused"
        values={{ truck: 'XY-000-ZZ', tonnage: '9999' }}
        onSubmit={refusedByServer}
        submitted
      />
      <State
        caption="A disabled field: its input is disabled, its label dims"
        label="Weighing, with a disabled field"
        values={{ truck: 'XY-000-ZZ', tonnage: '' }}
        truckDisabled
      />
      <State
        caption="Sent: the button is busy until the response"
        label="Weighing, sent"
        values={{ truck: 'XY-000-ZZ', tonnage: '28.4' }}
        onSubmit={neverSent}
        submitted
      />
    </div>
  )
}

const meta = {
  title: 'Molecules/Form',
  component: WeighingForm,
  // The stories show every state themselves: no control would change them.
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof WeighingForm>

export default meta
type Story = StoryObj<typeof meta>

/**
 * Every state of the form in each theme, on the page and on a surface. Tab through a form
 * to see the focus ring of its inputs and of its button; the busy button keeps its ring at
 * full strength. The form takes the width a screen gives it, here at most 384px
 * (`max-w-sm`): at a phone width it fills its panel; from `lg` the two themes sit side by
 * side.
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

async function recordWeighing() {
  await new Promise((done) => setTimeout(done, 1500))
  showSuccessToast('Weighing recorded')
}

/**
 * The whole path, in the theme of the toolbar: an error shows once its field loses the
 * focus, and goes as soon as it is corrected; a valid form is sent (1.5s, the button busy)
 * and a success toast confirms it, in a portal.
 */
export const SubmitFlow: Story = {
  render: () => (
    <>
      <Toaster />
      <WeighingForm onSubmit={recordWeighing} />
    </>
  ),
}
