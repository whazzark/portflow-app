import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { z } from 'zod'

import { useAppForm } from '@portflow/design-system/molecules/form/use-app-form'

// A form of the tests: its labels and values are examples, not those of the product.
const DOORS = [
  { id: 'd1', label: 'Door 1' },
  { id: 'd2', label: 'Door 2' },
  { id: 'd7', label: 'Door 7' },
]

const schema = z.object({
  door: z.string().min(1, 'Choose a door'),
  crews: z.array(z.string()).min(1, 'Choose a crew'),
})

type Values = z.input<typeof schema>

/** What the test reads of the form when it is submitted. */
type SubmittedForm = {
  value: Values
  formApi: { setErrorMap: (map: object) => void }
}

type SubmitHandler = (form: SubmittedForm) => unknown

const EMPTY: Values = { door: '', crews: [] }

type ComboboxFormProps = Readonly<{
  onSubmit?: SubmitHandler
  values?: Values
  disabled?: boolean
  defaultOpen?: boolean
}>

function labelOf(id: string): string | undefined {
  return DOORS.find((door) => door.id === id)?.label
}

function ComboboxForm({
  onSubmit = () => {},
  values = EMPTY,
  disabled = false,
  defaultOpen = false,
}: ComboboxFormProps) {
  const form = useAppForm({
    defaultValues: values,
    validators: { onDynamic: schema },
    onSubmit: (submitted) => onSubmit(submitted as unknown as SubmittedForm),
  })

  return (
    <form.AppForm>
      <form.Form aria-label="Shift">
        <form.AppField name="door">
          {(field) => (
            <field.Field disabled={disabled}>
              <field.Label>Door</field.Label>
              <field.Combobox defaultOpen={defaultOpen}>
                <field.ComboboxTrigger>
                  <field.ComboboxValue placeholder="Choose a door">
                    {labelOf(field.state.value)}
                  </field.ComboboxValue>
                </field.ComboboxTrigger>
                <field.ComboboxContent label="Search a door">
                  <field.ComboboxInput placeholder="Search a door" />
                  <field.ComboboxList>
                    <field.ComboboxEmpty>No door found.</field.ComboboxEmpty>
                    <field.ComboboxGroup heading="North shed">
                      {DOORS.map((door) => (
                        <field.ComboboxItem key={door.id} value={door.id}>
                          {door.label}
                        </field.ComboboxItem>
                      ))}
                    </field.ComboboxGroup>
                    <field.ComboboxSeparator />
                    <field.ComboboxItem value="d9" disabled>
                      Door 9
                    </field.ComboboxItem>
                  </field.ComboboxList>
                </field.ComboboxContent>
              </field.Combobox>
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
        <form.AppField name="crews">
          {(field) => (
            <field.Field disabled={disabled}>
              <field.Label>Crews</field.Label>
              <field.MultiCombobox>
                <field.ComboboxTrigger>
                  <field.ComboboxValue placeholder="Choose the crews">
                    {field.state.value.join(', ')}
                  </field.ComboboxValue>
                </field.ComboboxTrigger>
                <field.ComboboxContent label="Search a crew">
                  <field.ComboboxInput placeholder="Search a crew" />
                  <field.ComboboxList>
                    <field.ComboboxEmpty>No crew found.</field.ComboboxEmpty>
                    {['Red', 'Blue', 'Green'].map((crew) => (
                      <field.ComboboxItem key={crew} value={crew}>
                        {crew}
                      </field.ComboboxItem>
                    ))}
                  </field.ComboboxList>
                </field.ComboboxContent>
              </field.MultiCombobox>
              <field.Error />
            </field.Field>
          )}
        </form.AppField>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}

function fields() {
  return {
    door: screen.getByRole('combobox', { name: 'Door' }),
    crews: screen.getByRole('combobox', { name: 'Crews' }),
    save: screen.getByRole('button', { name: 'Save' }),
  }
}

test('a combobox is named by its label and shows its placeholder while nothing is chosen', () => {
  render(<ComboboxForm />)
  const { door, crews } = fields()

  expect(door).toHaveTextContent('Choose a door')
  expect(door).toHaveAttribute('aria-expanded', 'false')
  expect(door).toHaveAttribute('data-placeholder')
  expect(crews).toHaveTextContent('Choose the crews')
})

test('Enter opens the list: the focus goes to its search, and the list is named by the label', async () => {
  const user = userEvent.setup()
  render(<ComboboxForm />)
  const { door } = fields()

  door.focus()
  await user.keyboard('{Enter}')

  expect(door).toHaveAttribute('aria-expanded', 'true')
  const search = screen.getByRole('combobox', { name: 'Search a door' })
  expect(search).toHaveFocus()
  const list = screen.getByRole('listbox', { name: 'Door' })
  expect(search).toHaveAttribute('aria-controls', list.id)
  expect(screen.getByRole('dialog', { name: 'Door' })).toContainElement(list)
  expect(screen.getByRole('group', { name: 'North shed' })).toBeInTheDocument()
  expect(list).not.toHaveAttribute('aria-multiselectable')
})

test('the arrow keys open the list too', async () => {
  const user = userEvent.setup()
  render(<ComboboxForm />)
  const { door } = fields()

  door.focus()
  await user.keyboard('{ArrowDown}')

  expect(screen.getByRole('combobox', { name: 'Search a door' })).toHaveFocus()
})

test('one value: typing narrows the options, Enter chooses one, closes the list and gives the focus back', async () => {
  const user = userEvent.setup()
  render(<ComboboxForm />)
  const { door } = fields()

  door.focus()
  await user.keyboard('{Enter}')
  await user.keyboard('7')
  expect(screen.getAllByRole('option')).toHaveLength(1)
  await user.keyboard('{Enter}')

  expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  expect(door).toHaveFocus()
  expect(door).toHaveTextContent('Door 7')
  expect(door).not.toHaveAttribute('data-placeholder')

  // Opened again, the chosen option is checked.
  await user.keyboard('{Enter}')
  expect(screen.getByRole('option', { name: 'Door 7' })).toHaveAttribute('aria-checked', 'true')
  expect(screen.getByRole('option', { name: 'Door 1' })).toHaveAttribute('aria-checked', 'false')
})

test('a search that leaves no option says so', async () => {
  const user = userEvent.setup()
  render(<ComboboxForm />)

  await user.click(fields().door)
  await user.keyboard('xyz')

  expect(screen.queryAllByRole('option')).toHaveLength(0)
  expect(screen.getByText('No door found.')).toBeInTheDocument()
})

test('several values: each option chosen is checked and the list stays open; choosing one again removes it', async () => {
  const user = userEvent.setup()
  const onSubmit = vi.fn<SubmitHandler>()
  render(<ComboboxForm onSubmit={onSubmit} values={{ door: 'd1', crews: [] }} />)
  const { crews, save } = fields()

  await user.click(crews)
  const list = screen.getByRole('listbox', { name: 'Crews' })
  expect(list).toHaveAttribute('aria-multiselectable', 'true')
  await user.click(within(list).getByRole('option', { name: 'Red' }))
  await user.click(within(list).getByRole('option', { name: 'Green' }))
  await user.click(within(list).getByRole('option', { name: 'Blue' }))
  await user.click(within(list).getByRole('option', { name: 'Red' }))

  expect(within(list).getByRole('option', { name: 'Green' })).toHaveAttribute(
    'aria-checked',
    'true',
  )
  expect(within(list).getByRole('option', { name: 'Red' })).toHaveAttribute('aria-checked', 'false')
  await user.keyboard('{Escape}')
  expect(crews).toHaveFocus()
  expect(crews).toHaveTextContent('Green, Blue')

  await user.click(save)
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledOnce())
  expect(onSubmit.mock.calls[0]?.[0].value).toEqual({ door: 'd1', crews: ['Green', 'Blue'] })
})

test('several values: Enter chooses the highlighted option and keeps the list open', async () => {
  const user = userEvent.setup()
  render(<ComboboxForm />)
  const { crews } = fields()

  crews.focus()
  await user.keyboard('{Enter}')
  await user.keyboard('{ArrowDown}{Enter}')

  expect(screen.getByRole('option', { name: 'Blue' })).toHaveAttribute('aria-checked', 'true')
  expect(screen.getByRole('combobox', { name: 'Search a crew' })).toHaveFocus()
})

test('a disabled option cannot be chosen', async () => {
  const user = userEvent.setup()
  render(<ComboboxForm />)
  const { door } = fields()

  await user.click(door)
  const disabled = screen.getByRole('option', { name: 'Door 9' })
  expect(disabled).toHaveAttribute('aria-disabled', 'true')
  await user.click(disabled)

  expect(door).toHaveTextContent('Choose a door')
})

test('submitting shows the error of each combobox under it, described and invalid', async () => {
  const user = userEvent.setup()
  const onSubmit = vi.fn<SubmitHandler>()
  render(<ComboboxForm onSubmit={onSubmit} />)
  const { door, crews, save } = fields()

  await user.click(save)

  await vi.waitFor(() => expect(door).toHaveAccessibleDescription('Choose a door'))
  expect(door).toHaveAttribute('aria-invalid', 'true')
  expect(crews).toHaveAccessibleDescription('Choose a crew')
  expect(crews).toHaveAttribute('aria-invalid', 'true')
  expect(onSubmit).not.toHaveBeenCalled()

  // The error goes as soon as a value is chosen.
  await user.click(door)
  await user.click(screen.getByRole('option', { name: 'Door 2' }))
  expect(door).not.toHaveAccessibleDescription()
  expect(door).not.toHaveAttribute('aria-invalid')
})

test('a combobox shows its error once the focus leaves it with the list closed, not while it is open', async () => {
  const user = userEvent.setup()
  render(<ComboboxForm />)
  const { door } = fields()

  door.focus()
  await user.keyboard('{Enter}')
  expect(screen.getByRole('listbox')).toBeVisible()
  expect(door).not.toHaveAccessibleDescription()
  await user.keyboard('{Escape}')
  expect(door).toHaveFocus()
  expect(door).not.toHaveAccessibleDescription()

  await user.tab()
  expect(door).toHaveAccessibleDescription('Choose a door')
})

test('a combobox closed by a click outside has been left: it shows its error', async () => {
  const user = userEvent.setup()
  render(<ComboboxForm />)
  const { door } = fields()

  await user.click(door)
  expect(screen.getByRole('listbox')).toBeVisible()
  await user.click(document.body)

  expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  await vi.waitFor(() => expect(door).toHaveAccessibleDescription('Choose a door'))
})

test('an error of the server on a combobox goes away when its value changes', async () => {
  const user = userEvent.setup()
  render(
    <ComboboxForm
      values={{ door: 'd1', crews: ['Red'] }}
      onSubmit={({ formApi }) => {
        formApi.setErrorMap({
          onServer: { fields: { door: 'This door is closed.', crews: 'Red is off duty.' } },
        })
      }}
    />,
  )
  const { door, crews, save } = fields()

  await user.click(save)
  expect(door).toHaveAccessibleDescription('This door is closed.')
  expect(crews).toHaveAccessibleDescription('Red is off duty.')

  await user.click(door)
  await user.click(screen.getByRole('option', { name: 'Door 2' }))
  expect(door).not.toHaveAccessibleDescription()

  await user.click(crews)
  await user.click(screen.getByRole('option', { name: 'Blue' }))
  expect(crews).not.toHaveAccessibleDescription()
})

test('a disabled field disables its combobox and dims its label', () => {
  render(<ComboboxForm disabled />)
  const { door, crews } = fields()

  expect(door).toBeDisabled()
  expect(crews).toBeDisabled()
  expect(screen.getByText('Door')).toHaveAttribute('data-disabled', '')
})

test('the trigger looks like a select: the height, the type and the border of a control', () => {
  render(<ComboboxForm />)
  const { door } = fields()

  expect(door).toHaveClass('h-control', 'text-control', 'w-full', 'aria-invalid:border-destructive')
})

// A story draws the list open, held in the panel of its theme.
test('a combobox can open on its first render', () => {
  render(<ComboboxForm defaultOpen />)

  expect(fields().door).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByRole('listbox', { name: 'Door' })).toBeVisible()
})

type LeftFormProps = Readonly<{ onLeft: () => void }>

/** A combobox whose list is open, beside another control; `onLeft` is called when it is left. */
function LeftForm({ onLeft }: LeftFormProps) {
  const form = useAppForm({ defaultValues: { door: '' } })

  return (
    <form.AppForm>
      <form.Form aria-label="Shift">
        <form.AppField name="door" listeners={{ onBlur: onLeft }}>
          {(field) => (
            <field.Field>
              <field.Label>Door</field.Label>
              <field.Combobox defaultOpen>
                <field.ComboboxTrigger>
                  <field.ComboboxValue placeholder="Choose a door" />
                </field.ComboboxTrigger>
                <field.ComboboxContent label="Search a door">
                  <field.ComboboxInput />
                  <field.ComboboxList>
                    <field.ComboboxItem value="d1">Door 1</field.ComboboxItem>
                  </field.ComboboxList>
                </field.ComboboxContent>
              </field.Combobox>
            </field.Field>
          )}
        </form.AppField>
        <button type="button">Elsewhere</button>
      </form.Form>
    </form.AppForm>
  )
}

/** Renders the form, and settles the timers of its opening: those left are of the closing. */
function renderOpen() {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const onLeft = vi.fn<() => void>()
  const { unmount } = render(<LeftForm onLeft={onLeft} />)
  act(() => vi.runAllTimers())
  expect(screen.getByRole('combobox', { name: 'Search a door' })).toHaveFocus()

  return { onLeft, unmount }
}

function closeWithEscape() {
  fireEvent.keyDown(screen.getByRole('combobox', { name: 'Search a door' }), { key: 'Escape' })
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
}

describe('once its list closes, a combobox checks whether it has been left', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  // Radix gives the focus back in a timer of its own, which nothing cancels; the check of the
  // field starts from there.
  test('removed before the focus is given back, it starts no check', () => {
    const { onLeft, unmount } = renderOpen()

    closeWithEscape()
    unmount()
    vi.advanceTimersToNextTimer()

    expect(vi.getTimerCount()).toBe(0)
    vi.runAllTimers()
    expect(onLeft).not.toHaveBeenCalled()
  })

  test('removed once the focus is given back, it cancels its check', () => {
    const { onLeft, unmount } = renderOpen()

    closeWithEscape()
    act(() => vi.advanceTimersToNextTimer())
    expect(screen.getByRole('combobox', { name: 'Door' })).toHaveFocus()
    expect(vi.getTimerCount()).toBe(1)
    unmount()

    expect(vi.getTimerCount()).toBe(0)
    vi.runAllTimers()
    expect(onLeft).not.toHaveBeenCalled()
  })

  test('closed by a focus outside, it has been left', () => {
    const { onLeft } = renderOpen()

    const elsewhere = screen.getByRole('button', { name: 'Elsewhere' })
    act(() => elsewhere.focus())
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    act(() => vi.runAllTimers())

    expect(elsewhere).toHaveFocus()
    expect(onLeft).toHaveBeenCalledOnce()
  })

  test('closed with the focus given back to it, it has not been left', () => {
    const { onLeft } = renderOpen()

    closeWithEscape()
    act(() => vi.runAllTimers())

    expect(screen.getByRole('combobox', { name: 'Door' })).toHaveFocus()
    expect(onLeft).not.toHaveBeenCalled()
  })
})
