import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { z } from 'zod'

import { useAppForm } from '@portflow/design-system/molecules/form/use-app-form'

// A form of the tests: its labels are examples, not labels of the product.
const schema = z.object({
  name: z.string().trim().min(1, 'Enter a name'),
  tonnage: z
    .string()
    .trim()
    .min(1, 'Enter a tonnage')
    .transform(Number)
    .pipe(z.number({ error: 'Enter a number' }).positive('Enter a tonnage above zero')),
})

type Values = z.input<typeof schema>

/** What the test reads of the form when it is submitted. */
type SubmittedForm = {
  value: Values
  formApi: { setErrorMap: (map: object) => void }
}

type SubmitHandler = (form: SubmittedForm) => unknown

type TestFormProps = {
  onSubmit: SubmitHandler
  nameDisabled?: boolean
  tonnageInputDisabled?: boolean
}

function TestForm({ onSubmit, nameDisabled, tonnageInputDisabled }: TestFormProps) {
  const form = useAppForm({
    defaultValues: { name: '', tonnage: '' } satisfies Values,
    validators: { onDynamic: schema },
    onSubmit,
  })

  return (
    <form.AppForm>
      <form.Form aria-label="Weighing">
        <form.AppField name="name">
          {(field) => (
            <field.Field disabled={nameDisabled}>
              <field.Label>Name</field.Label>
              <field.TextInput />
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
        <form.AppField name="tonnage">
          {(field) => (
            <field.Field>
              <field.Label>Tonnage</field.Label>
              <field.NumberInput disabled={tonnageInputDisabled} />
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}

function renderForm(onSubmit: SubmitHandler = () => {}) {
  render(<TestForm onSubmit={onSubmit} />)

  return {
    name: screen.getByRole('textbox', { name: 'Name' }),
    tonnage: screen.getByRole('textbox', { name: 'Tonnage' }),
    save: screen.getByRole('button', { name: 'Save' }),
  }
}

test('each input is named by its label; a number input asks for a decimal keyboard', () => {
  const { tonnage } = renderForm()

  expect(tonnage).toHaveAttribute('inputmode', 'decimal')
})

test('a number input sets its figures in columns, still aligned left', () => {
  const { name, tonnage } = renderForm()

  expect(tonnage).toHaveClass('tabular-nums')
  expect(tonnage).not.toHaveClass('text-right')
  expect(name).not.toHaveClass('tabular-nums')
})

test('an error of the schema shows under its field once the field loses the focus', async () => {
  const user = userEvent.setup()
  const { name, tonnage } = renderForm()

  await user.click(name)
  expect(screen.queryByText('Enter a name')).not.toBeInTheDocument()
  await user.click(tonnage)

  expect(name).toHaveAccessibleDescription('Enter a name')
  expect(name).toBeInvalid()
  // The tonnage has not lost the focus yet: its error does not show.
  expect(tonnage).not.toHaveAccessibleDescription()
  expect(tonnage).toBeValid()
})

test('an error goes away as soon as the field is corrected', async () => {
  const user = userEvent.setup()
  const { name, tonnage } = renderForm()

  await user.type(tonnage, 'abc')
  await user.tab()
  expect(tonnage).toHaveAccessibleDescription('Enter a number')

  await user.clear(tonnage)
  await user.type(tonnage, '12.5')

  expect(tonnage).not.toHaveAccessibleDescription()
  expect(tonnage).toBeValid()
  expect(name).toBeValid()
})

test('an error that shows stays while its value is still wrong, and goes before the field is left', async () => {
  const user = userEvent.setup()
  const { tonnage } = renderForm()
  await user.type(tonnage, 'abc')
  await user.tab()
  expect(tonnage).toHaveAccessibleDescription('Enter a number')

  await user.type(tonnage, '{Backspace}')
  expect(tonnage).toHaveValue('ab')
  expect(tonnage).toHaveAccessibleDescription('Enter a number')
  expect(tonnage).toBeInvalid()

  // Still wrong, for another reason: the error says the one of the value.
  await user.clear(tonnage)
  expect(tonnage).toHaveAccessibleDescription('Enter a tonnage')
  await user.type(tonnage, '0')
  expect(tonnage).toHaveAccessibleDescription('Enter a tonnage above zero')
  await user.type(tonnage, '.')
  expect(tonnage).toHaveAccessibleDescription('Enter a tonnage above zero')

  await user.type(tonnage, '5')
  expect(tonnage).toHaveFocus()
  expect(tonnage).not.toHaveAccessibleDescription()
  expect(tonnage).toBeValid()
})

test('Enter in the last field sends a valid form at the first press', async () => {
  const user = userEvent.setup()
  const onSubmit = vi.fn<SubmitHandler>()
  const { name, tonnage } = renderForm(onSubmit)
  await user.type(name, 'Hold 1')
  await user.tab()
  expect(tonnage).toHaveFocus()

  await user.keyboard('12{Enter}')

  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledOnce())
  expect(onSubmit.mock.calls[0]?.[0].value).toEqual({ name: 'Hold 1', tonnage: '12' })
  expect(tonnage).not.toHaveAccessibleDescription()
})

test('a field typed for the first time shows no error because another field has one', async () => {
  const user = userEvent.setup()
  const { name, tonnage } = renderForm()
  await user.click(name)
  await user.tab()
  expect(name).toHaveAccessibleDescription('Enter a name')

  for (const key of ['a', 'b', '{Backspace}', '{Backspace}']) {
    await user.keyboard(key)
    expect(tonnage).not.toHaveAccessibleDescription()
    expect(tonnage).toBeValid()
    expect(name).toHaveAccessibleDescription('Enter a name')
  }
})

test('after an empty form is submitted, the error of each field follows its own value', async () => {
  const user = userEvent.setup()
  const { name, tonnage, save } = renderForm()
  await user.click(save)
  expect(name).toHaveAccessibleDescription('Enter a name')
  expect(tonnage).toHaveAccessibleDescription('Enter a tonnage')

  // A space is no name: still wrong, and the other field keeps its error.
  await user.type(name, ' ')
  expect(name).toHaveAccessibleDescription('Enter a name')
  expect(tonnage).toHaveAccessibleDescription('Enter a tonnage')

  await user.type(name, 'H')
  expect(name).not.toHaveAccessibleDescription()
  expect(tonnage).toHaveAccessibleDescription('Enter a tonnage')

  await user.type(tonnage, '-')
  expect(tonnage).toHaveAccessibleDescription('Enter a number')
  await user.type(tonnage, '1')
  expect(tonnage).toHaveAccessibleDescription('Enter a tonnage above zero')
  expect(name).not.toHaveAccessibleDescription()

  await user.type(tonnage, '{Home}{Delete}')
  expect(tonnage).toHaveValue('1')
  expect(tonnage).not.toHaveAccessibleDescription()
})

test('a field that shows no error is checked when it is left, not while it is typed', async () => {
  const user = userEvent.setup()
  const { tonnage } = renderForm()
  await user.type(tonnage, '12')
  await user.tab()

  await user.type(tonnage, 'x')
  expect(tonnage).not.toHaveAccessibleDescription()

  await user.tab()
  expect(tonnage).toHaveAccessibleDescription('Enter a number')
})

test('Enter shows the error of every field as it is now, the one being typed included', async () => {
  const user = userEvent.setup()
  const onSubmit = vi.fn<SubmitHandler>()
  const { name, tonnage } = renderForm(onSubmit)
  await user.click(name)
  await user.tab()

  await user.keyboard('abc{Enter}')

  await vi.waitFor(() => expect(tonnage).toHaveAccessibleDescription('Enter a number'))
  expect(name).toHaveAccessibleDescription('Enter a name')
  expect(onSubmit).not.toHaveBeenCalled()
})

test('an error set by the server stays while another field changes', async () => {
  const user = userEvent.setup()
  const { name, tonnage, save } = renderForm(({ formApi }) => {
    formApi.setErrorMap({ onServer: { fields: { tonnage: 'This value is out of range.' } } })
  })
  await user.type(name, 'Hold 1')
  await user.type(tonnage, '9999')
  await user.click(save)

  await user.type(name, '2')

  expect(tonnage).toHaveAccessibleDescription('This value is out of range.')
  expect(name).not.toHaveAccessibleDescription()
})

const holdsSchema = z.object({
  truck: z.object({ name: z.string().trim().min(1, 'Enter a name') }),
  holds: z.array(z.object({ tonnage: z.string().regex(/^\d+$/, 'Enter a number') })),
})

/** A form whose fields are in an object and in a list. */
function HoldsForm() {
  const form = useAppForm({
    defaultValues: { truck: { name: '' }, holds: [{ tonnage: '' }, { tonnage: '' }] },
    validators: { onDynamic: holdsSchema },
  })

  return (
    <form.AppForm>
      <form.Form aria-label="Holds">
        <form.AppField name="truck.name">
          {(field) => (
            <field.Field>
              <field.Label>Truck</field.Label>
              <field.TextInput />
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
        <form.AppField name="holds[1].tonnage">
          {(field) => (
            <field.Field>
              <field.Label>Hold 2</field.Label>
              <field.NumberInput />
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
      </form.Form>
    </form.AppForm>
  )
}

test('the error of a field in an object or in a list follows its value too', async () => {
  const user = userEvent.setup()
  render(<HoldsForm />)
  const truck = screen.getByRole('textbox', { name: 'Truck' })
  const hold = screen.getByRole('textbox', { name: 'Hold 2' })
  await user.click(truck)
  await user.tab()
  await user.tab()

  await user.type(truck, ' ')
  expect(truck).toHaveAccessibleDescription('Enter a name')
  await user.type(truck, 'T')
  expect(truck).not.toHaveAccessibleDescription()

  await user.type(hold, 'a')
  expect(hold).toHaveAccessibleDescription('Enter a number')
  await user.type(hold, '{Backspace}1')
  expect(hold).not.toHaveAccessibleDescription()
})

type NameValues = Readonly<{ name: string }>

type NameFormProps = Readonly<{
  onSubmit: () => void
  validate?: (form: Readonly<{ value: NameValues }>) => unknown
}>

/** A form with no schema, or whose values a function checks, as in Claude Design. */
function NameForm({ onSubmit, validate }: NameFormProps) {
  const form = useAppForm({
    defaultValues: { name: '' },
    validators: validate === undefined ? undefined : { onDynamic: validate },
    onSubmit,
  })

  return (
    <form.AppForm>
      <form.Form aria-label="Name">
        <form.AppField name="name">
          {(field) => (
            <field.Field>
              <field.Label>Name</field.Label>
              <field.TextInput />
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
      </form.Form>
    </form.AppForm>
  )
}

test('a form with no schema is typed into and sent', async () => {
  const user = userEvent.setup()
  const onSubmit = vi.fn<() => void>()
  render(<NameForm onSubmit={onSubmit} />)

  await user.type(screen.getByRole('textbox', { name: 'Name' }), 'H{Enter}')

  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledOnce())
})

test('a function in place of the schema checks the values at the same times', async () => {
  const user = userEvent.setup()
  render(
    <NameForm
      onSubmit={() => {}}
      validate={({ value }) =>
        value.name.length < 2 ? { fields: { name: 'Enter two letters' } } : undefined
      }
    />,
  )
  const name = screen.getByRole('textbox', { name: 'Name' })
  await user.click(name)
  await user.tab()

  await user.type(name, 'H')
  expect(name).toHaveAccessibleDescription('Enter two letters')
  await user.type(name, 'o')
  expect(name).not.toHaveAccessibleDescription()
})

test('submitting shows the errors of every field and sends nothing', async () => {
  const user = userEvent.setup()
  const onSubmit = vi.fn<SubmitHandler>()
  const { name, tonnage, save } = renderForm(onSubmit)

  await user.click(save)

  expect(name).toHaveAccessibleDescription('Enter a name')
  expect(tonnage).toHaveAccessibleDescription('Enter a tonnage')
  expect(onSubmit).not.toHaveBeenCalled()
})

test('the submit button cannot be pressed again while the form is sent', async () => {
  const user = userEvent.setup()
  let resolve: (() => void) | undefined
  const sent = new Promise<void>((done) => {
    resolve = done
  })
  const onSubmit = vi.fn<SubmitHandler>(() => sent)
  const { name, tonnage, save } = renderForm(onSubmit)
  await user.type(name, 'Hold 1')
  await user.type(tonnage, '12')

  await user.click(save)
  expect(save).toHaveAttribute('aria-disabled', 'true')
  expect(save).toHaveAttribute('aria-busy', 'true')
  expect(save).toHaveFocus()
  await user.click(save)
  await user.type(tonnage, '{Enter}')

  resolve?.()
  await vi.waitFor(() => expect(save).not.toHaveAttribute('aria-disabled'))
  expect(onSubmit).toHaveBeenCalledOnce()
  expect(onSubmit.mock.calls[0]?.[0].value).toEqual({ name: 'Hold 1', tonnage: '12' })
})

test('an error set by the server shows under its field, keeps the values, and goes away when the field changes', async () => {
  const user = userEvent.setup()
  const { name, tonnage, save } = renderForm(({ formApi }) => {
    formApi.setErrorMap({ onServer: { fields: { tonnage: 'This value is out of range.' } } })
  })
  await user.type(name, 'Hold 1')
  await user.type(tonnage, '9999')

  await user.click(save)

  expect(tonnage).toHaveAccessibleDescription('This value is out of range.')
  expect(name).toHaveValue('Hold 1')
  expect(tonnage).toHaveValue('9999')

  await user.type(tonnage, '{Backspace}')
  expect(tonnage).not.toHaveAccessibleDescription()
  expect(tonnage).toBeValid()
})

test('a disabled field disables its input and dims its label', () => {
  render(<TestForm onSubmit={() => {}} nameDisabled />)

  const name = screen.getByRole('textbox', { name: 'Name' })
  const tonnage = screen.getByRole('textbox', { name: 'Tonnage' })
  expect(name).toBeDisabled()
  expect(screen.getByText('Name')).toHaveAttribute('data-disabled', '')
  expect(screen.getByText('Name')).toHaveClass(
    'data-disabled:not-data-[disabled=false]:text-text-muted',
  )
  // The other field of the form stays enabled, its label without the attribute.
  expect(tonnage).toBeEnabled()
  expect(screen.getByText('Tonnage')).not.toHaveAttribute('data-disabled')
})

test('an enabled field neither disables its input nor marks its label', () => {
  const { name } = renderForm()

  expect(name).toBeEnabled()
  expect(screen.getByText('Name')).not.toHaveAttribute('data-disabled')
})

test('an input disabled by itself is disabled, and its field does not dim its label', () => {
  render(<TestForm onSubmit={() => {}} tonnageInputDisabled />)

  expect(screen.getByRole('textbox', { name: 'Tonnage' })).toBeDisabled()
  expect(screen.getByText('Tonnage')).not.toHaveAttribute('data-disabled')
})

test('the error of a field is a text of the body role, in the danger colour', async () => {
  const user = userEvent.setup()
  const { save } = renderForm()

  await user.click(save)

  const error = screen.getByText('Enter a name')
  expect(error).toHaveClass('text-body', 'text-danger')
  expect(error).not.toHaveClass('text-sm')
})

test('the error of a field stays in the accessibility tree while empty, so that it is read out when it appears', () => {
  renderForm()

  // A live region removed from the tree (`display: none`) is not watched by every screen
  // reader: one shown and filled at once is not always read out.
  const region = document.querySelector('[aria-live="polite"]')
  expect(region).toBeEmptyDOMElement()
  expect(region).toHaveClass('empty:sr-only')
  expect(region).not.toHaveClass('empty:hidden')
})

/** A form whose screen stretches its submit button across the form. */
function StretchedSubmitForm() {
  const form = useAppForm({ defaultValues: {} })

  return (
    <form.AppForm>
      <form.Form aria-label="Stretched">
        <form.SubmitButton className="self-stretch">Send</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}

test('the submit button stands 24px under the last field: 8px more than between fields', () => {
  const { save } = renderForm()

  // Inside the 16px gap of the group of fields, its own 8px makes 24px.
  expect(save).toHaveClass('mt-2')
  expect(save.closest('[data-slot=field-group]')).toHaveClass('gap-4')
})

test('the submit button keeps the width of its label, unless the screen stretches it', () => {
  const { save } = renderForm()

  expect(save).toHaveClass('self-start')

  render(<StretchedSubmitForm />)
  const stretched = screen.getByRole('button', { name: 'Send' })
  expect(stretched).toHaveClass('self-stretch')
  expect(stretched).not.toHaveClass('self-start')
})

type LaidOutFormProps = Readonly<{ truckDisabled?: boolean }>

/** A form laid out in sets of fields, with a description and a separator. */
function LaidOutForm({ truckDisabled = false }: LaidOutFormProps) {
  const form = useAppForm({
    defaultValues: { name: '', tonnage: '' } satisfies Values,
    validators: { onDynamic: schema },
  })

  return (
    <form.AppForm>
      <form.Form aria-label="Laid out">
        <form.FieldSet disabled={truckDisabled}>
          <form.Legend>Truck</form.Legend>
          <form.Description>The truck at the weighbridge.</form.Description>
          <form.Group>
            <form.AppField name="name">
              {(field) => (
                <field.Field orientation="horizontal">
                  <field.Content>
                    <field.Label>Name</field.Label>
                    <field.Description>As on the registration.</field.Description>
                  </field.Content>
                  <field.TextInput />
                  <field.Error />
                </field.Field>
              )}
            </form.AppField>
          </form.Group>
        </form.FieldSet>
        <form.Separator />
        <form.FieldSet>
          <form.Legend>Weighing</form.Legend>
          <form.AppField name="tonnage">
            {(field) => (
              <field.Field>
                <field.Label>Tonnage</field.Label>
                <field.NumberInput />
                <field.Error />
              </field.Field>
            )}
          </form.AppField>
        </form.FieldSet>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}

test('a description describes its input, before its error', async () => {
  const user = userEvent.setup()
  render(<LaidOutForm />)
  const name = screen.getByRole('textbox', { name: 'Name' })
  const tonnage = screen.getByRole('textbox', { name: 'Tonnage' })

  await vi.waitFor(() => expect(name).toHaveAccessibleDescription('As on the registration.'))
  // A field with no description is described by nothing until it shows an error.
  expect(tonnage).not.toHaveAccessibleDescription()

  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(name).toHaveAccessibleDescription('As on the registration. Enter a name')
})

test('a set of fields is a group named by its legend, apart from the next one', () => {
  render(<LaidOutForm />)

  const truck = screen.getByRole('group', { name: 'Truck' })
  expect(within(truck).getByRole('textbox', { name: 'Name' })).toBeInTheDocument()
  expect(within(truck).queryByRole('textbox', { name: 'Tonnage' })).not.toBeInTheDocument()
  const weighing = screen.getByRole('group', { name: 'Weighing' })
  expect(within(weighing).getByRole('textbox', { name: 'Tonnage' })).toBeInTheDocument()
  // The separator between them is decorative: nothing to read out. It is the field
  // divider, with no fill behind a text, not the separator of shadcn/ui.
  expect(screen.queryByRole('separator')).not.toBeInTheDocument()
  expect(document.querySelector('[data-slot=field-divider]')).toBeInTheDocument()
  expect(document.querySelector('[data-slot=field-separator]')).not.toBeInTheDocument()
})

test('a field takes an orientation', () => {
  render(<LaidOutForm />)

  const name = screen.getByRole('textbox', { name: 'Name' })
  expect(name.closest('[data-slot=field]')).toHaveAttribute('data-orientation', 'horizontal')
  const tonnage = screen.getByRole('textbox', { name: 'Tonnage' })
  expect(tonnage.closest('[data-slot=field]')).toHaveAttribute('data-orientation', 'vertical')
})

test('a disabled set of fields disables its inputs and dims their labels', () => {
  render(<LaidOutForm truckDisabled />)

  expect(screen.getByRole('textbox', { name: 'Name' })).toBeDisabled()
  expect(screen.getByText('Name')).toHaveAttribute('data-disabled', '')
  expect(screen.getByRole('textbox', { name: 'Tonnage' })).toBeEnabled()
})

test('a description under a legend describes its set of fields', async () => {
  render(<LaidOutForm />)

  await vi.waitFor(() =>
    expect(screen.getByRole('group', { name: 'Truck' })).toHaveAccessibleDescription(
      'The truck at the weighbridge.',
    ),
  )
  // A set with no description is described by nothing.
  expect(screen.getByRole('group', { name: 'Weighing' })).not.toHaveAccessibleDescription()
})

// A form of choices: a checkbox holds a boolean, a select and a radio group the value of
// the option taken (empty while none is).
const choicesSchema = z.object({
  sealed: z.boolean().refine((sealed) => sealed, 'Confirm the hatches are sealed'),
  berth: z.string().min(1, 'Choose a berth'),
  discharge: z.string().min(1, 'Choose a discharge'),
})

type ChoicesValues = z.input<typeof choicesSchema>

type ChoicesFormProps = Readonly<{
  onSubmit?: SubmitHandler
  disabled?: boolean
  setDisabled?: boolean
  values?: ChoicesValues
}>

const NO_CHOICES: ChoicesValues = { sealed: false, berth: '', discharge: '' }

function ChoicesForm({
  onSubmit = () => {},
  disabled = false,
  setDisabled = false,
  values = NO_CHOICES,
}: ChoicesFormProps) {
  const form = useAppForm({
    defaultValues: values,
    validators: { onDynamic: choicesSchema },
    onSubmit: (submitted) => onSubmit(submitted as unknown as SubmittedForm),
  })

  return (
    <form.AppForm>
      <form.Form aria-label="Choices">
        <form.FieldSet disabled={setDisabled}>
          <form.Legend>Hold</form.Legend>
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
                  <field.Radio>
                    <field.RadioItem value="grab" />
                    <field.Label>Grab</field.Label>
                  </field.Radio>
                  <field.RadioCard>
                    <field.RadioItem value="conveyor" />
                    <field.Content>
                      <field.Title>Conveyor</field.Title>
                      <field.Description>Belt to the shed.</field.Description>
                    </field.Content>
                  </field.RadioCard>
                </field.RadioGroup>
                <field.Error />
              </field.Field>
            )}
          </form.AppField>
        </form.FieldSet>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}

function choices() {
  return {
    sealed: screen.getByRole('checkbox', { name: 'Hatches sealed' }),
    berth: screen.getByRole('combobox', { name: 'Berth' }),
    discharge: screen.getByRole('radiogroup', { name: 'Discharge' }),
    save: screen.getByRole('button', { name: 'Save' }),
  }
}

test('a checkbox, a select and a radio group are named by their labels', () => {
  render(<ChoicesForm />)

  // The label of a choice names its radio, not the group: the group keeps the field's label.
  expect(screen.getByText('Grab')).not.toHaveAttribute('id')

  const { berth } = choices()
  expect(berth).toHaveTextContent('Choose a berth')
  expect(screen.getByRole('radio', { name: 'Grab' })).toBeInTheDocument()
  // A choice in a card is named by its title and its description.
  expect(screen.getByRole('radio', { name: 'Conveyor Belt to the shed.' })).toBeInTheDocument()
})

test('submitting shows the error of each choice under it, described and invalid', async () => {
  const user = userEvent.setup()
  const onSubmit = vi.fn<SubmitHandler>()
  render(<ChoicesForm onSubmit={onSubmit} />)
  const { sealed, berth, discharge, save } = choices()

  await user.click(save)

  await vi.waitFor(() =>
    expect(sealed).toHaveAccessibleDescription(
      'Before the first grab. Confirm the hatches are sealed',
    ),
  )
  expect(sealed).toHaveAttribute('aria-invalid', 'true')
  expect(berth).toHaveAccessibleDescription('Choose a berth')
  expect(berth).toHaveAttribute('aria-invalid', 'true')
  expect(discharge).toHaveAccessibleDescription('Choose a discharge')
  expect(discharge).toHaveAttribute('aria-invalid', 'true')
  // The description of a card is part of its name, not of the description of the group.
  expect(discharge).not.toHaveAccessibleDescription(/Belt to the shed/)
  expect(onSubmit).not.toHaveBeenCalled()
})

test('each choice clears its error as soon as it is made, and the values are sent', async () => {
  const user = userEvent.setup()
  const onSubmit = vi.fn<SubmitHandler>()
  render(<ChoicesForm onSubmit={onSubmit} />)
  const { sealed, berth, discharge, save } = choices()
  await user.click(save)

  await user.click(sealed)
  expect(sealed).toBeChecked()
  expect(sealed).toHaveAccessibleDescription('Before the first grab.')
  expect(sealed).not.toHaveAttribute('aria-invalid')

  berth.focus()
  await user.keyboard('{Enter}')
  await user.keyboard('{ArrowDown}{Enter}')
  expect(berth).toHaveTextContent('South quay')
  expect(berth).not.toHaveAccessibleDescription()

  await user.click(screen.getByRole('radio', { name: 'Grab' }))
  expect(discharge).not.toHaveAccessibleDescription()
  expect(discharge).not.toHaveAttribute('aria-invalid')

  await user.click(save)
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledOnce())
  expect(onSubmit.mock.calls[0]?.[0].value).toEqual({
    sealed: true,
    berth: 'south',
    discharge: 'grab',
  })
})

test('a choice shows its error once it loses the focus, not while the list is open', async () => {
  const user = userEvent.setup()
  render(<ChoicesForm />)
  const { sealed, berth, discharge } = choices()

  await user.tab()
  expect(sealed).toHaveFocus()
  await user.tab()
  expect(berth).toHaveFocus()
  await vi.waitFor(() =>
    expect(sealed).toHaveAccessibleDescription(
      'Before the first grab. Confirm the hatches are sealed',
    ),
  )

  // Opening the list moves the focus into it: the select shows no error yet.
  await user.keyboard('{Enter}')
  expect(screen.getByRole('listbox')).toBeVisible()
  expect(berth).not.toHaveAccessibleDescription()
  await user.keyboard('{Escape}')
  expect(berth).toHaveFocus()
  await user.tab()
  expect(berth).toHaveAccessibleDescription('Choose a berth')

  // Moving between the radios of a group is not leaving it.
  const grab = screen.getByRole('radio', { name: 'Grab' })
  expect(grab).toHaveFocus()
  await user.keyboard('{ArrowDown}')
  expect(discharge).not.toHaveAccessibleDescription()
  await user.tab()
  expect(discharge).toHaveAccessibleDescription('Choose a discharge')
})

test('an error of the server on a choice goes away when the choice changes', async () => {
  const user = userEvent.setup()
  render(
    <ChoicesForm
      values={{ sealed: true, berth: 'north', discharge: 'grab' }}
      onSubmit={({ formApi }) => {
        formApi.setErrorMap({
          onServer: { fields: { berth: 'This berth is closed.', discharge: 'Not here.' } },
        })
      }}
    />,
  )
  const { berth, discharge, save } = choices()

  await user.click(save)
  expect(berth).toHaveAccessibleDescription('This berth is closed.')
  expect(discharge).toHaveAccessibleDescription('Not here.')

  berth.focus()
  await user.keyboard('{Enter}')
  await user.keyboard('{ArrowDown}{Enter}')
  expect(berth).not.toHaveAccessibleDescription()
  await user.click(screen.getByRole('radio', { name: /Conveyor/ }))
  expect(discharge).not.toHaveAccessibleDescription()
})

test('a disabled field disables its choice and dims its label', () => {
  render(<ChoicesForm disabled />)
  const { sealed, berth } = choices()

  expect(sealed).toBeDisabled()
  expect(berth).toBeDisabled()
  for (const radio of screen.getAllByRole('radio')) {
    expect(radio).toBeDisabled()
  }
  expect(screen.getByText('Berth')).toHaveAttribute('data-disabled', '')
})

test('a disabled set of fields disables every choice inside', () => {
  render(<ChoicesForm setDisabled />)
  const { sealed, berth } = choices()

  expect(sealed).toBeDisabled()
  expect(berth).toBeDisabled()
  for (const radio of screen.getAllByRole('radio')) {
    expect(radio).toBeDisabled()
  }
})

/** A form whose only parts are those of the form family: no atom is imported for it. */
function CardForm() {
  const form = useAppForm({
    defaultValues: { sealed: false },
    validators: {
      onDynamic: z.object({
        sealed: z.boolean().refine((sealed) => sealed, 'Confirm the hatches are sealed'),
      }),
    },
  })

  return (
    <form.AppForm>
      <form.Form aria-label="Card">
        <form.AppField name="sealed">
          {(field) => (
            <field.Field>
              <field.CheckboxCard>
                <field.Checkbox />
                <field.Content>
                  <field.Title>Hatches sealed</field.Title>
                  <field.Description>Before the first grab.</field.Description>
                </field.Content>
              </field.CheckboxCard>
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}

test('a select composed only of the parts of the field shows its groups and its options', async () => {
  const user = userEvent.setup()
  render(<ChoicesForm />)
  const { berth } = choices()

  berth.focus()
  await user.keyboard('{Enter}')
  expect(screen.getByRole('group', { name: 'Quays' })).toBeInTheDocument()
  expect(screen.getByRole('option', { name: 'Anchorage' })).toBeInTheDocument()
  await user.keyboard('{End}{Enter}')
  expect(berth).toHaveTextContent('Anchorage')
})

test('a checkbox in a card is named by its title and description, its error under the card', async () => {
  const user = userEvent.setup()
  render(<CardForm />)

  const sealed = screen.getByRole('checkbox', { name: 'Hatches sealed Before the first grab.' })
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(sealed).toHaveAccessibleDescription('Confirm the hatches are sealed')
  expect(sealed).toHaveAttribute('aria-invalid', 'true')

  // A click anywhere on the card checks the box and clears the error.
  await user.click(screen.getByText('Before the first grab.'))
  expect(sealed).toBeChecked()
  expect(sealed).not.toHaveAccessibleDescription()
})

// A form with a comment over several lines: its label and messages are examples.
const commentSchema = z.object({
  comment: z.string().trim().min(1, 'Enter a comment'),
  other: z.string(),
})

type CommentValues = z.input<typeof commentSchema>

/** What the test reads of the comment form when it is submitted. */
type CommentSubmitHandler = (form: {
  value: CommentValues
  formApi: { setErrorMap: (map: object) => void }
}) => unknown

type CommentFormProps = Readonly<{
  onSubmit: CommentSubmitHandler
  fieldDisabled?: boolean
  textAreaDisabled?: boolean
  described?: boolean
}>

function CommentForm({ onSubmit, fieldDisabled, textAreaDisabled, described }: CommentFormProps) {
  const form = useAppForm({
    defaultValues: { comment: '', other: '' } satisfies CommentValues,
    validators: { onDynamic: commentSchema },
    onSubmit,
  })

  return (
    <form.AppForm>
      <form.Form aria-label="Closure">
        <form.AppField name="comment">
          {(field) => (
            <field.Field disabled={fieldDisabled}>
              <field.Label>Comment</field.Label>
              <field.TextArea disabled={textAreaDisabled} />
              {described ? (
                <field.Description>What the next shift should know.</field.Description>
              ) : null}
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
        <form.AppField name="other">
          {(field) => (
            <field.Field>
              <field.Label>Other</field.Label>
              <field.TextInput />
            </field.Field>
          )}
        </form.AppField>
        <form.SubmitButton>Close</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}

function renderCommentForm(props: Partial<CommentFormProps> = {}) {
  render(<CommentForm onSubmit={() => {}} {...props} />)

  return {
    comment: screen.getByRole('textbox', { name: 'Comment' }),
    other: screen.getByRole('textbox', { name: 'Other' }),
    close: screen.getByRole('button', { name: 'Close' }),
  }
}

test('a text area is a textarea named by its label, whose lines are sent as typed', async () => {
  const user = userEvent.setup()
  const onSubmit = vi.fn<CommentSubmitHandler>()
  const { comment, close } = renderCommentForm({ onSubmit })

  expect(comment.tagName).toBe('TEXTAREA')
  await user.type(comment, 'Hold 2 swept.{Enter}Grab changed.')
  // Enter adds a line: it does not send the form.
  expect(onSubmit).not.toHaveBeenCalled()
  await user.click(close)

  expect(onSubmit).toHaveBeenCalledOnce()
  expect(onSubmit.mock.calls[0]?.[0].value).toMatchObject({
    comment: 'Hold 2 swept.\nGrab changed.',
  })
})

test('a text area shows its error once it loses the focus, and clears it when corrected', async () => {
  const user = userEvent.setup()
  const { comment, other } = renderCommentForm()

  await user.click(comment)
  await user.click(other)
  expect(comment).toHaveAccessibleDescription('Enter a comment')
  expect(comment).toBeInvalid()

  await user.type(comment, 'Rain')
  expect(comment).not.toHaveAccessibleDescription()
  expect(comment).toBeValid()
})

test('a described text area names its description, then its error', async () => {
  const user = userEvent.setup()
  const { comment, close } = renderCommentForm({ described: true })

  expect(comment).toHaveAccessibleDescription('What the next shift should know.')
  await user.click(close)
  expect(comment).toHaveAccessibleDescription('What the next shift should know. Enter a comment')
})

test('an error of the server on a text area goes away when its text changes', async () => {
  const user = userEvent.setup()
  const { comment, close } = renderCommentForm({
    onSubmit: ({ formApi }) => {
      formApi.setErrorMap({ onServer: { fields: { comment: 'This comment is too long.' } } })
    },
  })
  await user.type(comment, 'Rain')

  await user.click(close)
  expect(comment).toHaveAccessibleDescription('This comment is too long.')
  expect(comment).toHaveValue('Rain')

  await user.type(comment, '{Backspace}')
  expect(comment).not.toHaveAccessibleDescription()
  expect(comment).toBeValid()
})

test('a disabled field disables its text area and dims its label', () => {
  renderCommentForm({ fieldDisabled: true })

  expect(screen.getByRole('textbox', { name: 'Comment' })).toBeDisabled()
  expect(screen.getByText('Comment')).toHaveAttribute('data-disabled', '')
})

test('a text area disabled by itself is disabled, and its field does not dim its label', () => {
  renderCommentForm({ textAreaDisabled: true })

  expect(screen.getByRole('textbox', { name: 'Comment' })).toBeDisabled()
  expect(screen.getByText('Comment')).not.toHaveAttribute('data-disabled')
})

// A date and a time: the calendar in a popover, and an input of a time. Their values are
// the date and the time as the user chose them, with no time zone (the questions of the
// format are the screen's): `YYYY-MM-DD` and `HH:mm`, the empty string while none is.
const momentSchema = z.object({
  startDate: z.string().min(1, 'Choose a date'),
  startTime: z.string().min(1, 'Enter a time'),
})

type MomentValues = z.input<typeof momentSchema>

type MomentFormProps = Readonly<{
  onSubmit?: SubmitHandler
  disabled?: boolean
  values?: MomentValues
}>

function MomentForm({
  onSubmit = () => {},
  disabled = false,
  values = { startDate: '', startTime: '' },
}: MomentFormProps) {
  const form = useAppForm({
    defaultValues: values,
    validators: { onDynamic: momentSchema },
    onSubmit: (submitted) => onSubmit(submitted as unknown as SubmittedForm),
  })

  return (
    <form.AppForm>
      <form.Form aria-label="Moment">
        <form.FieldSet>
          <form.Legend>Start</form.Legend>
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
        </form.FieldSet>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}

function moment() {
  return {
    date: screen.getByRole('button', { name: /^Date/ }),
    time: screen.getByLabelText('Time'),
    save: screen.getByRole('button', { name: 'Save' }),
  }
}

test('the date is a button named by its label and its value, which says it opens a dialog', () => {
  render(<MomentForm values={{ startDate: '2026-12-09', startTime: '' }} />)
  const { date } = moment()

  expect(date).toHaveAccessibleName('Date Dec 9, 2026')
  expect(date).toHaveAttribute('aria-haspopup', 'dialog')
  expect(date).toHaveAttribute('aria-expanded', 'false')
})

test('with no date, the button shows its placeholder in the muted colour', () => {
  render(<MomentForm />)
  const { date } = moment()

  expect(date).toHaveAccessibleName('Date Choose a date')
  expect(date).toHaveAttribute('data-placeholder', '')
  expect(date).toHaveClass('data-[placeholder]:text-muted-foreground')
})

test('the date opens a calendar on its day, chosen with the keyboard, then gives the focus back', async () => {
  const user = userEvent.setup()
  render(<MomentForm values={{ startDate: '2026-12-09', startTime: '' }} />)
  const { date } = moment()

  date.focus()
  await user.keyboard('{Enter}')
  const dialog = await screen.findByRole('dialog', { name: 'Date' })
  expect(within(dialog).getByRole('grid', { name: 'December 2026' })).toBeInTheDocument()
  expect(within(dialog).getByRole('button', { name: /December 9th, 2026/ })).toHaveFocus()

  await user.keyboard('{ArrowRight}{Enter}')

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(date).toHaveFocus()
  expect(date).toHaveAccessibleName('Date Dec 10, 2026')
})

test('Escape closes the calendar without changing the date', async () => {
  const user = userEvent.setup()
  render(<MomentForm values={{ startDate: '2026-12-09', startTime: '' }} />)
  const { date } = moment()

  await user.click(date)
  await screen.findByRole('dialog', { name: 'Date' })
  await user.keyboard('{ArrowRight}{Escape}')

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(date).toHaveFocus()
  expect(date).toHaveAccessibleName('Date Dec 9, 2026')
})

test('the time is an input of a time, its figures in columns', () => {
  render(<MomentForm />)
  const { time } = moment()

  expect(time).toHaveAttribute('type', 'time')
  expect(time).toHaveClass('tabular-nums')
})

test('submitting shows the error of the date and of the time, described and invalid', async () => {
  const user = userEvent.setup()
  const onSubmit = vi.fn<SubmitHandler>()
  render(<MomentForm onSubmit={onSubmit} />)
  const { date, time, save } = moment()

  await user.click(save)

  await vi.waitFor(() => expect(date).toHaveAccessibleDescription('Choose a date'))
  expect(date).toHaveAttribute('aria-invalid', 'true')
  expect(time).toHaveAccessibleDescription('Enter a time')
  expect(time).toBeInvalid()
  expect(onSubmit).not.toHaveBeenCalled()
})

test('the date shows its error once it loses the focus, not while its calendar is open', async () => {
  const user = userEvent.setup()
  render(<MomentForm />)
  const { date, time } = moment()

  await user.tab()
  expect(date).toHaveFocus()
  await user.keyboard('{Enter}')
  await screen.findByRole('dialog', { name: 'Date' })
  expect(date).not.toHaveAccessibleDescription()
  await user.keyboard('{Escape}')
  expect(date).toHaveFocus()
  await user.tab()

  expect(time).toHaveFocus()
  expect(date).toHaveAccessibleDescription('Choose a date')
})

test('the date and the time are sent as chosen, with no time zone', async () => {
  const user = userEvent.setup()
  const onSubmit = vi.fn<SubmitHandler>()
  render(<MomentForm onSubmit={onSubmit} values={{ startDate: '2026-12-09', startTime: '' }} />)
  const { date, time, save } = moment()

  await user.click(date)
  await screen.findByRole('dialog', { name: 'Date' })
  await user.keyboard('{ArrowLeft}{Enter}')
  await user.type(time, '07:45')
  await user.click(save)

  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledOnce())
  expect(onSubmit.mock.calls[0]?.[0].value).toEqual({
    startDate: '2026-12-08',
    startTime: '07:45',
  })
})

test('an error of the server on the date goes away when the date changes', async () => {
  const user = userEvent.setup()
  render(
    <MomentForm
      values={{ startDate: '2026-12-09', startTime: '07:45' }}
      onSubmit={({ formApi }) => {
        formApi.setErrorMap({ onServer: { fields: { startDate: 'The shift has ended.' } } })
      }}
    />,
  )
  const { date, save } = moment()

  await user.click(save)
  expect(date).toHaveAccessibleDescription('The shift has ended.')

  await user.click(date)
  await screen.findByRole('dialog', { name: 'Date' })
  await user.keyboard('{ArrowRight}{Enter}')
  expect(date).not.toHaveAccessibleDescription()
})

test('a disabled field disables its date and its time, and dims their labels', () => {
  render(<MomentForm disabled />)
  const { date, time } = moment()

  expect(date).toBeDisabled()
  expect(time).toBeDisabled()
  expect(screen.getByText('Date')).toHaveAttribute('data-disabled', '')
})

// The trigger of the date looks like the other controls of a form: the fill of an input,
// its border darker when hovered, never the hover fill of an outlined button, the type of
// a value, and the border of an error.
test('the date looks like the other controls of a form', () => {
  render(<MomentForm />)
  const { date } = moment()

  expect(date).toHaveClass(
    'h-control',
    'w-full',
    'bg-surface',
    'text-control',
    'hover:not-aria-invalid:border-text',
    'aria-invalid:border-destructive',
    'data-[state=open]:not-aria-invalid:border-ring',
  )
  expect(date).not.toHaveClass('text-label', 'hover:bg-accent')
})

// A click outside closes the calendar without giving the focus back to the date: the
// field has been left, and shows its error.
test('the date shows its error once a click outside closes its calendar elsewhere', async () => {
  const user = userEvent.setup()
  render(<MomentForm />)
  const { date, time } = moment()

  await user.click(date)
  await screen.findByRole('dialog', { name: 'Date' })
  await user.click(time)

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(time).toHaveFocus()
  await vi.waitFor(() => expect(date).toHaveAccessibleDescription('Choose a date'))
})

// A field with a unit: the screen gives the unit, here an example.
type UnitFormProps = {
  described?: boolean
  disabled?: boolean
  withUnit?: boolean
}

function UnitForm({ described = false, disabled = false, withUnit = true }: UnitFormProps) {
  const form = useAppForm({
    defaultValues: { name: '', tonnage: '' } satisfies Values,
    validators: { onDynamic: schema },
    onSubmit: () => {},
  })

  return (
    <form.AppForm>
      <form.Form aria-label="Weighing">
        <form.AppField name="tonnage">
          {(field) => (
            <field.Field disabled={disabled}>
              <field.Label>Tonnage</field.Label>
              <field.InputGroup>
                <field.NumberInput />
                {withUnit ? <field.Unit>t</field.Unit> : null}
              </field.InputGroup>
              {described ? <field.Description>As weighed.</field.Description> : null}
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}

test('a number input with a unit is named by its label and described by its unit', async () => {
  render(<UnitForm />)

  const tonnage = screen.getByRole('textbox', { name: 'Tonnage' })
  await vi.waitFor(() => expect(tonnage).toHaveAccessibleDescription('t'))
  expect(tonnage).toHaveAttribute('inputmode', 'decimal')
  expect(tonnage).toHaveClass('tabular-nums')
})

test('the unit describes its input first, then the description, then the error', async () => {
  const user = userEvent.setup()
  render(<UnitForm described />)
  const tonnage = screen.getByRole('textbox', { name: 'Tonnage' })

  await vi.waitFor(() => expect(tonnage).toHaveAccessibleDescription('t As weighed.'))
  await user.click(screen.getByRole('button', { name: 'Save' }))

  expect(tonnage).toBeInvalid()
  expect(tonnage).toHaveAccessibleDescription('t As weighed. Enter a tonnage')
})

test('a group with no unit describes its input by nothing until it shows an error', () => {
  render(<UnitForm withUnit={false} />)

  expect(screen.getByRole('textbox', { name: 'Tonnage' })).not.toHaveAccessibleDescription()
})

test('a number input with a unit is typed into, and a click on its unit focuses it', async () => {
  const user = userEvent.setup()
  render(<UnitForm />)
  const tonnage = screen.getByRole('textbox', { name: 'Tonnage' })

  await user.click(screen.getByText('t'))
  expect(tonnage).toHaveFocus()
  await user.keyboard('12.5')
  expect(tonnage).toHaveValue('12.5')
  // The input draws no control of its own: the group draws it.
  expect(tonnage).toHaveAttribute('data-slot', 'input-group-control')
})

test('a disabled field disables the input of its group and dims its label', async () => {
  const user = userEvent.setup()
  render(<UnitForm disabled />)
  const tonnage = screen.getByRole('textbox', { name: 'Tonnage' })

  expect(tonnage).toBeDisabled()
  await user.tab()
  expect(tonnage).not.toHaveFocus()
  expect(screen.getByText('Tonnage')).toHaveAttribute('data-disabled')
})
