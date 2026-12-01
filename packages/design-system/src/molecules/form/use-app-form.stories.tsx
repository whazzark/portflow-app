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
  /**
   * The name of the form, read by assistive technologies: a named form is a landmark. The
   * samples of `Variants` have none, as each is drawn four times (two themes, on the page
   * and on a surface) and landmarks of one page need distinct names; their caption names
   * them.
   */
  label?: string
  values?: WeighingValues
  /** Disables the truck field: its input, and its label dims. */
  truckDisabled?: boolean
  /** Describes the weight field: what it asks for, under its input. */
  described?: boolean
  /**
   * Shows the unit of the weight after its value, in a group, in place of the unit in its
   * label. The unit is an example: a screen gives its own.
   */
  withUnit?: boolean
  /** Disables the weight field: its input, its unit with it, and its label dims. */
  tonnageDisabled?: boolean
  /** Lays the fields out in two sets, each named by its legend, apart by a separator. */
  inSets?: boolean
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
        tonnage: 'This weight is above the maximum the weighbridge records. Weigh the truck again.',
      },
    },
  })
}

function WeighingForm({
  label,
  values = EMPTY,
  truckDisabled = false,
  described = false,
  withUnit = false,
  tonnageDisabled = false,
  inSets = false,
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

  const truckField = (
    <form.AppField name="truck">
      {(field) => (
        <field.Field disabled={truckDisabled}>
          <field.Label>Truck</field.Label>
          <field.TextInput />
          <field.Error />
        </field.Field>
      )}
    </form.AppField>
  )
  const tonnageField = (
    <form.AppField name="tonnage">
      {(field) => (
        <field.Field disabled={tonnageDisabled}>
          {withUnit ? (
            <>
              <field.Label>Gross weight</field.Label>
              <field.InputGroup>
                <field.NumberInput />
                <field.Unit>t</field.Unit>
              </field.InputGroup>
            </>
          ) : (
            <>
              <field.Label>Gross weight (t)</field.Label>
              <field.NumberInput />
            </>
          )}
          {described ? (
            <field.Description>The weight the weighbridge shows, in tonnes.</field.Description>
          ) : null}
          <field.Error />
        </field.Field>
      )}
    </form.AppField>
  )

  return (
    <form.AppForm>
      <form.Form aria-label={label} className="max-w-sm">
        {inSets ? (
          <>
            <form.FieldSet>
              <form.Legend>Vehicle</form.Legend>
              {truckField}
            </form.FieldSet>
            <form.Separator />
            <form.FieldSet>
              <form.Legend>Weighing</form.Legend>
              {tonnageField}
            </form.FieldSet>
          </>
        ) : (
          <>
            {truckField}
            {tonnageField}
          </>
        )}
        <form.SubmitButton>Record</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}

// A form of choices: a checkbox holds a boolean, a select and a radio group the value of
// the option taken, empty while none is.
const choicesSchema = z.object({
  sealed: z.boolean().refine((sealed) => sealed, 'Confirm the hatches are sealed'),
  berth: z.string().min(1, 'Choose a berth'),
  discharge: z.string().min(1, 'Choose a discharge'),
  swept: z.boolean(),
})

type ChoicesValues = z.input<typeof choicesSchema>

const NO_CHOICES: ChoicesValues = { sealed: false, berth: '', discharge: '', swept: false }

type ChoicesFormProps = Readonly<{
  values?: ChoicesValues
  /** Disables every field: each choice, and its label dims. */
  disabled?: boolean
  /** Story only: submits the form once shown, to draw its errors without a click. */
  submitted?: boolean
}>

function ChoicesForm({
  values = NO_CHOICES,
  disabled = false,
  submitted = false,
}: ChoicesFormProps) {
  const form = useAppForm({
    defaultValues: values,
    validators: { onDynamic: choicesSchema },
    onSubmit: nothing,
  })

  // Synchronises the story with a click it does not make: submitting is outside React.
  useEffect(() => {
    if (submitted) {
      void form.handleSubmit()
    }
  }, [form, submitted])

  return (
    <form.AppForm>
      <form.Form className="max-w-sm">
        <form.AppField name="sealed">
          {(field) => (
            <field.Field orientation="horizontal" disabled={disabled}>
              <field.Checkbox />
              <field.Content>
                <field.Label>Hatches sealed</field.Label>
                <field.Description>Before the first grab.</field.Description>
                <field.Error />
              </field.Content>
            </field.Field>
          )}
        </form.AppField>
        <form.AppField name="berth">
          {(field) => (
            <field.Field disabled={disabled}>
              <field.Label>Berth</field.Label>
              <field.Select>
                <field.SelectTrigger>
                  <field.SelectValue placeholder="Choose a berth" />
                </field.SelectTrigger>
                <field.SelectContent>
                  <field.SelectGroup>
                    <field.SelectLabel>Quays</field.SelectLabel>
                    <field.SelectItem value="north">North quay</field.SelectItem>
                    <field.SelectItem value="south">South quay</field.SelectItem>
                  </field.SelectGroup>
                  <field.SelectSeparator />
                  <field.SelectItem value="anchorage">Anchorage</field.SelectItem>
                </field.SelectContent>
              </field.Select>
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
        <form.AppField name="discharge">
          {(field) => (
            <field.Field disabled={disabled}>
              <field.Label>Discharge</field.Label>
              <field.RadioGroup>
                <field.RadioCard>
                  <field.RadioItem value="grab" />
                  <field.Content>
                    <field.Title>Grab</field.Title>
                    <field.Description>From the hold to the hopper.</field.Description>
                  </field.Content>
                </field.RadioCard>
                <field.RadioCard>
                  <field.RadioItem value="conveyor" />
                  <field.Content>
                    <field.Title>Conveyor</field.Title>
                    <field.Description>Along the belt to the shed.</field.Description>
                  </field.Content>
                </field.RadioCard>
                <field.Radio>
                  <field.RadioItem value="pump" />
                  <field.Label>Pump, a plain choice</field.Label>
                </field.Radio>
              </field.RadioGroup>
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
        <form.AppField name="swept">
          {(field) => (
            <field.Field disabled={disabled}>
              <field.CheckboxCard>
                <field.Checkbox />
                <field.Content>
                  <field.Title>Hold swept</field.Title>
                  <field.Description>A checkbox in a card.</field.Description>
                </field.Content>
              </field.CheckboxCard>
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
        <form.SubmitButton>Record</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}

// A form of a comment, over several lines: the text is sent as typed, its lines included.
const commentSchema = z.object({
  comment: z.string().trim().min(1, 'Enter a comment'),
})

type CommentValues = z.input<typeof commentSchema>

type CommentFormProps = Readonly<{
  values?: CommentValues
  /** Disables the field: its textarea, and its label dims. */
  disabled?: boolean
  /** Describes the field: what it asks for, under its textarea. */
  described?: boolean
  /** Story only: submits the form once shown, to draw its error without a click. */
  submitted?: boolean
}>

function CommentForm({
  values = { comment: '' },
  disabled = false,
  described = false,
  submitted = false,
}: CommentFormProps) {
  const form = useAppForm({
    defaultValues: values,
    validators: { onDynamic: commentSchema },
    onSubmit: nothing,
  })

  // Synchronises the story with a click it does not make: submitting is outside React.
  useEffect(() => {
    if (submitted) {
      void form.handleSubmit()
    }
  }, [form, submitted])

  return (
    <form.AppForm>
      <form.Form className="max-w-sm">
        <form.AppField name="comment">
          {(field) => (
            <field.Field disabled={disabled}>
              <field.Label>Comment</field.Label>
              <field.TextArea />
              {described ? (
                <field.Description>What the next shift should know.</field.Description>
              ) : null}
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
        <form.SubmitButton>Record</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}

type CommentStateProps = Readonly<{ caption: string } & CommentFormProps>

/** One state of the comment form, under the caption that names it. */
function CommentState({ caption, ...props }: CommentStateProps) {
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-caption text-text-muted">{caption}</figcaption>
      <CommentForm {...props} />
    </figure>
  )
}

const LONG_COMMENT =
  'Discharge stopped twice for rain in the afternoon.\nThe grab of crane 2 was changed before the last hold, and the quay was swept after the final draft survey.'

// A date and a time: the calendar in a popover, and an input of a time. Their values are
// the day chosen, `YYYY-MM-DD`, and the time typed, `HH:mm`, with no time zone; the empty
// string while none is.
const momentSchema = z.object({
  startDate: z.string().min(1, 'Choose a date'),
  startTime: z.string().min(1, 'Enter a time'),
})

type MomentValues = z.input<typeof momentSchema>

const NO_MOMENT: MomentValues = { startDate: '', startTime: '' }

type MomentFormProps = Readonly<{
  /** The name of the form, for the story that uses it alone (see `WeighingForm`). */
  label?: string
  values?: MomentValues
  /** Disables both fields: the date and the time, and their labels dim. */
  disabled?: boolean
  /** Story only: submits the form once shown, to draw its errors without a click. */
  submitted?: boolean
}>

function MomentForm({
  label,
  values = NO_MOMENT,
  disabled = false,
  submitted = false,
}: MomentFormProps) {
  const form = useAppForm({
    defaultValues: values,
    validators: { onDynamic: momentSchema },
    onSubmit: nothing,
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
        <form.FieldSet>
          <form.Legend>Planned start</form.Legend>
          <form.Group className="grid grid-cols-2">
            <form.AppField name="startDate">
              {(field) => (
                <field.Field disabled={disabled}>
                  <field.Label>Date</field.Label>
                  <field.DatePicker>
                    <field.DatePickerTrigger placeholder="Choose a date" />
                    <field.DatePickerCalendar />
                  </field.DatePicker>
                  <field.Error />
                </field.Field>
              )}
            </form.AppField>
            <form.AppField name="startTime">
              {(field) => (
                <field.Field disabled={disabled}>
                  <field.Label>Time</field.Label>
                  <field.TimeInput />
                  <field.Error />
                </field.Field>
              )}
            </form.AppField>
          </form.Group>
        </form.FieldSet>
        <form.SubmitButton>Record</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}

type MomentStateProps = Readonly<{ caption: string } & MomentFormProps>

/** One state of the form of a date and a time, under the caption that names it. */
function MomentState({ caption, ...props }: MomentStateProps) {
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-caption text-text-muted">{caption}</figcaption>
      <MomentForm {...props} />
    </figure>
  )
}

type ChoicesStateProps = Readonly<{ caption: string } & ChoicesFormProps>

/** One state of the form of choices, under the caption that names it. */
function ChoicesState({ caption, ...props }: ChoicesStateProps) {
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-caption text-text-muted">{caption}</figcaption>
      <ChoicesForm {...props} />
    </figure>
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
      <State caption="Empty" />
      <State caption="Filled" values={{ truck: 'XY-000-ZZ', tonnage: '28.4' }} />
      <State caption="Submitted empty: each field shows its error" submitted />
      <State
        caption="Submitted with one invalid field"
        values={{ truck: 'XY-000-ZZ', tonnage: 'abc' }}
        submitted
      />
      <State
        caption="Refused by the server: a long error wraps under its field"
        values={{ truck: 'XY-000-ZZ', tonnage: '9999' }}
        onSubmit={refusedByServer}
        submitted
      />
      <State
        caption="A disabled field: its input is disabled, its label dims"
        values={{ truck: 'XY-000-ZZ', tonnage: '' }}
        truckDisabled
      />
      <State
        caption="A described field: its description under its input, before its error"
        values={{ truck: 'XY-000-ZZ', tonnage: 'abc' }}
        described
        submitted
      />
      <State
        caption="A unit after the value: read with the input, as its description"
        values={{ truck: 'XY-000-ZZ', tonnage: '28.4' }}
        withUnit
      />
      <State caption="A unit, empty" withUnit />
      <State
        caption="A unit on an invalid field: the border of the group turns danger"
        values={{ truck: 'XY-000-ZZ', tonnage: 'abc' }}
        withUnit
        described
        submitted
      />
      <State
        caption="A unit on a disabled field: the group dims, its unit with it"
        values={{ truck: 'XY-000-ZZ', tonnage: '28.4' }}
        withUnit
        tonnageDisabled
      />
      <State caption="Two sets of fields, each named by its legend, apart by a separator" inSets />
      <CommentState caption="A text area: empty" />
      <CommentState
        caption="A text area with several lines: it grows with its text"
        values={{ comment: LONG_COMMENT }}
      />
      <CommentState
        caption="A text area submitted empty, described: its description, then its error"
        described
        submitted
      />
      <CommentState
        caption="A text area disabled: it is disabled, its label dims"
        values={{ comment: 'Hold 2 swept.' }}
        disabled
      />
      <ChoicesState caption="Choices: a checkbox, a select, a radio group, a checkbox card, none made" />
      <ChoicesState caption="Choices submitted with none made: each shows its error" submitted />
      <ChoicesState
        caption="Choices made"
        values={{ sealed: true, berth: 'south', discharge: 'conveyor', swept: true }}
      />
      <ChoicesState
        caption="Choices disabled: each choice is disabled, its label dims"
        values={{ sealed: true, berth: 'north', discharge: 'grab', swept: true }}
        disabled
      />
      <MomentState caption="A date and a time, none chosen: the date shows its placeholder" />
      <MomentState
        caption="A date and a time, chosen"
        values={{ startDate: '2026-12-09', startTime: '07:45' }}
      />
      <MomentState caption="A date and a time submitted empty: each shows its error" submitted />
      <MomentState
        caption="A date and a time disabled: each is disabled, its label dims"
        values={{ startDate: '2026-12-09', startTime: '07:45' }}
        disabled
      />
      <State
        caption="Sent: the button is busy until the response"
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
      <WeighingForm label="Weighing" onSubmit={recordWeighing} />
    </>
  ),
}

/**
 * A date chosen in its calendar and a time typed, in the theme of the toolbar: the calendar
 * opens in a portal, on the month of the date (or of today), the focus on that day. The
 * arrow keys move between the days, Page Up and Page Down change the month, Enter chooses
 * and closes it, Escape closes it; either gives the focus back to the button of the date.
 */
export const DateAndTime: Story = {
  render: () => <MomentForm label="Planned start" />,
}
