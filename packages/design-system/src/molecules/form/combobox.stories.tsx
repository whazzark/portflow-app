import type { Meta, StoryObj } from '@storybook/react-vite'
import { Fragment, useEffect, useState } from 'react'
import { z } from 'zod'

import { useAppForm } from '@portflow/design-system/molecules/form/use-app-form'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

// The labels and values are examples: the labels of a screen come from its approved
// mock-up, and the doors and crews are invented.
const DOORS = [
  { id: 'n1', label: 'Door N1', shed: 'North shed' },
  { id: 'n2', label: 'Door N2', shed: 'North shed' },
  { id: 'n3', label: 'Door N3 (closed)', shed: 'North shed', closed: true },
  { id: 's7', label: 'Door S7', shed: 'South shed' },
  {
    id: 's12',
    label: 'Door S12, at the far end of the south shed, beside the second weighbridge',
    shed: 'South shed',
  },
]

const CREWS = ['Crew A', 'Crew B', 'Crew C', 'Crew D', 'Crew E']

const schema = z.object({
  door: z.string().min(1, 'Choose a door'),
  crews: z.array(z.string()).min(1, 'Choose at least one crew'),
})

type ComboboxValues = z.input<typeof schema>

const EMPTY: ComboboxValues = { door: '', crews: [] }

/** What submitting does once the values are valid: the form API sets the errors of the server. */
type SubmitHandler = (submitted: {
  formApi: { setErrorMap: (map: object) => void }
}) => Promise<void> | void

function nothing() {}

const refusedByServer: SubmitHandler = ({ formApi }) => {
  formApi.setErrorMap({
    onServer: { fields: { door: 'This door is closed for the shift. Choose another door.' } },
  })
}

type ComboboxFormProps = Readonly<{
  values?: ComboboxValues
  /** Disables both fields: each trigger, and its label dims. */
  disabled?: boolean
  onSubmit?: SubmitHandler
  /** Story only: submits the form once shown, to draw its errors without a click. */
  submitted?: boolean
  /**
   * Story only: the element the open list of the door renders into, held open in the panel
   * of its theme. Without it, the list is closed and opens in the theme of the toolbar.
   */
  stage?: HTMLElement
  /** Story only: the search typed in the open list. */
  search?: string
}>

function doorLabel(id: string): string | undefined {
  return DOORS.find((door) => door.id === id)?.label
}

/** What the trigger of several values shows: the first chosen, then how many more. */
function crewsLabel(crews: ReadonlyArray<string>): string {
  const [first, ...others] = crews

  return others.length === 0 ? (first ?? '') : `${first} and ${others.length} more`
}

function ComboboxForm({
  values = EMPTY,
  disabled = false,
  onSubmit = nothing,
  submitted = false,
  stage,
  search,
}: ComboboxFormProps) {
  const form = useAppForm({ defaultValues: values, validators: { onDynamic: schema }, onSubmit })
  const [query, setQuery] = useState(search ?? '')

  // Synchronises the story with a click it does not make: submitting is outside React.
  useEffect(() => {
    if (submitted) {
      void form.handleSubmit()
    }
  }, [form, submitted])

  return (
    <form.AppForm>
      <form.Form className="max-w-sm">
        <form.AppField name="door">
          {(field) => (
            <field.Field disabled={disabled}>
              <field.Label>Door</field.Label>
              <field.Combobox defaultOpen={stage !== undefined}>
                <field.ComboboxTrigger>
                  <field.ComboboxValue placeholder="Choose a door">
                    {doorLabel(field.state.value)}
                  </field.ComboboxValue>
                </field.ComboboxTrigger>
                <field.ComboboxContent
                  label="Search a door"
                  container={stage}
                  side={stage === undefined ? undefined : 'bottom'}
                  avoidCollisions={stage === undefined}
                  onOpenAutoFocus={
                    stage === undefined ? undefined : (event) => event.preventDefault()
                  }
                >
                  <field.ComboboxInput
                    placeholder="Search a door"
                    value={query}
                    onValueChange={setQuery}
                  />
                  <field.ComboboxList>
                    <field.ComboboxEmpty>No door matches the search.</field.ComboboxEmpty>
                    {['North shed', 'South shed'].map((shed, index) => (
                      <Fragment key={shed}>
                        {index > 0 ? <field.ComboboxSeparator /> : null}
                        <field.ComboboxGroup heading={shed}>
                          {DOORS.filter((door) => door.shed === shed).map((door) => (
                            <field.ComboboxItem
                              key={door.id}
                              value={door.id}
                              disabled={door.closed}
                            >
                              {door.label}
                            </field.ComboboxItem>
                          ))}
                        </field.ComboboxGroup>
                      </Fragment>
                    ))}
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
                    {crewsLabel(field.state.value)}
                  </field.ComboboxValue>
                </field.ComboboxTrigger>
                <field.ComboboxContent label="Search a crew">
                  <field.ComboboxInput placeholder="Search a crew" />
                  <field.ComboboxList>
                    <field.ComboboxEmpty>No crew matches the search.</field.ComboboxEmpty>
                    {CREWS.map((crew) => (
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
        <form.SubmitButton>Record</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}

type StateProps = Readonly<{ caption: string } & ComboboxFormProps>

/** One state of the form, under the caption that names it. */
function State({ caption, ...props }: StateProps) {
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-caption text-text-muted">{caption}</figcaption>
      <ComboboxForm {...props} />
    </figure>
  )
}

type OpenStateProps = Readonly<{ caption: string; values?: ComboboxValues; search?: string }>

/**
 * The list of the door held open and drawn inside the panel of its theme: its portal
 * renders into the stage, under the `data-theme` of the panel, where the body would take
 * the theme of the toolbar. It does not take the focus, so that the page does not scroll.
 */
function OpenState({ caption, values, search }: OpenStateProps) {
  const [stage, setStage] = useState<HTMLDivElement | null>(null)

  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-caption text-text-muted">{caption}</figcaption>
      <div ref={setStage} className="pb-88">
        {stage ? <ComboboxForm values={values} stage={stage} search={search} /> : null}
      </div>
    </figure>
  )
}

const CHOSEN: ComboboxValues = { door: 'n2', crews: ['Crew B'] }

/** Every state of the two comboboxes. */
function AllStates() {
  return (
    <div className="flex flex-col gap-8">
      <State caption="Nothing chosen: the placeholders" />
      <State caption="Chosen: one door, one crew" values={CHOSEN} />
      <State
        caption="A long door cut short, several crews"
        values={{ door: 's12', crews: ['Crew A', 'Crew C', 'Crew E'] }}
      />
      <State caption="Submitted with nothing chosen: each shows its error" submitted />
      <State
        caption="Refused by the server: a long error wraps under its field"
        values={CHOSEN}
        onSubmit={refusedByServer}
        submitted
      />
      <State caption="Disabled: each trigger is disabled, its label dims" disabled />
      <State caption="Disabled, with values" values={CHOSEN} disabled />
      <OpenState
        caption="Open: a group per shed, the chosen door checked, a closed door dimmed"
        values={CHOSEN}
      />
      <OpenState caption="Open, a search that leaves no door" search="crane" />
    </div>
  )
}

const meta = {
  title: 'Molecules/Form combobox',
  component: ComboboxForm,
  // The stories show every state themselves: no control would change them.
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof ComboboxForm>

export default meta
type Story = StoryObj<typeof meta>

/**
 * Every state of a combobox in each theme, on the page and on a surface: one value (the
 * door) and several (the crews). Tab to a trigger to see its focus ring; Enter, Space or an
 * arrow key opens its list in a portal, in the theme of the toolbar. The form takes at most
 * 384px (`max-w-sm`): at a phone width it fills its panel; from `lg` the two themes sit side
 * by side.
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
 * The real comboboxes, in the theme of the toolbar: type to narrow the list, the arrow keys
 * to move, Enter to choose. The door closes its list once chosen; the crews keep it open
 * until Escape.
 */
export const ChooseAndSubmit: Story = {
  render: () => <ComboboxForm />,
}
