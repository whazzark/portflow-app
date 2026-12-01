import type { Meta, StoryObj } from '@storybook/react-vite'
import { useId } from 'react'

import { Checkbox } from '@portflow/design-system/atoms/checkbox'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from '@portflow/design-system/atoms/field'
import { FieldDivider } from '@portflow/design-system/atoms/field-divider'
import { FieldLiveError } from '@portflow/design-system/atoms/field-error'
import { Input } from '@portflow/design-system/atoms/input'
import { RadioGroup, RadioGroupItem } from '@portflow/design-system/atoms/radio-group'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

// The labels and values are examples; the plates and weights are invented. A screen builds
// its fields with the form molecule (`molecules/form/use-app-form`), which binds these parts
// to the state of a field: this story shows the parts alone.

const meta = {
  title: 'Atoms/Field',
  component: Field,
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

type SampleProps = Readonly<{
  label: string
  value?: string
  description?: string
  error?: string
  errors?: { message: string }[]
  disabled?: boolean
  orientation?: 'vertical' | 'horizontal' | 'responsive'
}>

/** One field: its label, its input, its description and its error, tied by their ids. */
function Sample({
  label,
  value,
  description,
  error,
  errors,
  disabled = false,
  orientation,
}: SampleProps) {
  const id = useId()
  const invalid = error !== undefined || errors !== undefined
  const describedBy = [
    description === undefined ? undefined : `${id}-description`,
    invalid ? `${id}-error` : undefined,
  ].filter((part) => part !== undefined)

  return (
    <Field orientation={orientation} data-disabled={disabled ? 'true' : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        defaultValue={value}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy.length === 0 ? undefined : describedBy.join(' ')}
      />
      {description === undefined ? null : (
        <FieldDescription id={`${id}-description`}>{description}</FieldDescription>
      )}
      <FieldLiveError id={`${id}-error`} errors={errors}>
        {error}
      </FieldLiveError>
    </Field>
  )
}

type CheckSampleProps = Readonly<{
  title: string
  description: string
  checked?: boolean
  disabled?: boolean
}>

/** A checkbox beside its title and description, in a horizontal field. */
function CheckSample({ title, description, checked = false, disabled = false }: CheckSampleProps) {
  const id = useId()

  return (
    <Field orientation="horizontal" data-disabled={disabled ? 'true' : undefined}>
      <Checkbox
        id={id}
        defaultChecked={checked}
        disabled={disabled}
        aria-describedby={`${id}-description`}
      />
      <FieldContent>
        <FieldLabel htmlFor={id}>{title}</FieldLabel>
        <FieldDescription id={`${id}-description`}>{description}</FieldDescription>
      </FieldContent>
    </Field>
  )
}

/** A checkbox in a card: the label wraps the whole field and takes the primary once checked. */
function ChoiceCard({ title, description, checked = false, disabled = false }: CheckSampleProps) {
  const id = useId()

  return (
    <FieldLabel htmlFor={id}>
      <Field orientation="horizontal">
        <Checkbox id={id} defaultChecked={checked} disabled={disabled} />
        <FieldContent>
          <FieldTitle>{title}</FieldTitle>
          <FieldDescription>{description}</FieldDescription>
        </FieldContent>
      </Field>
    </FieldLabel>
  )
}

type RadioCardProps = Readonly<{ value: string; title: string; description: string }>

/** A radio in a card: one choice of a group, named by its title and its description. */
function RadioCard({ value, title, description }: RadioCardProps) {
  const id = useId()

  return (
    <FieldLabel htmlFor={id}>
      <Field orientation="horizontal">
        <RadioGroupItem id={id} value={value} />
        <FieldContent>
          <FieldTitle>{title}</FieldTitle>
          <FieldDescription>{description}</FieldDescription>
        </FieldContent>
      </Field>
    </FieldLabel>
  )
}

/** A set of radio choices in cards, named by its legend. */
function RadioCards() {
  const legend = useId()

  return (
    <FieldSet>
      <FieldLegend id={legend} variant="label">
        Discharge (radio choices in cards)
      </FieldLegend>
      <RadioGroup aria-labelledby={legend} defaultValue="grab">
        <RadioCard value="grab" title="Grab" description="A choice in a card, taken." />
        <RadioCard value="conveyor" title="Conveyor" description="A choice in a card, free." />
      </RadioGroup>
    </FieldSet>
  )
}

/** Every part and state of a field. */
function AllStates() {
  return (
    <div className="flex max-w-md flex-col gap-8">
      <FieldSet>
        <FieldLegend>Truck</FieldLegend>
        <FieldDescription>
          A legend names a set of fields; a description follows it.
        </FieldDescription>
        <FieldGroup>
          <Sample label="Plate" />
          <Sample label="Plate (filled)" value="XY-000-ZZ" />
          <Sample
            label="Gross weight (t)"
            value="28.4"
            description="The weight shown by the weighbridge."
          />
          <Sample label="Gross weight (t), invalid" value="abc" error="Enter a number" />
          <Sample
            label="Gross weight (t), a long error"
            value="9999"
            error="This weight is above the maximum the weighbridge records. Weigh the truck again."
          />
          <Sample
            label="Gross weight (t), several errors"
            value="-abc"
            errors={[{ message: 'Enter a number' }, { message: 'Enter a weight above zero' }]}
          />
          <Sample label="Hold (disabled field)" value="Hold 3" disabled />
        </FieldGroup>
      </FieldSet>
      <FieldDivider />
      <FieldSet>
        <FieldLegend variant="label">Orientations (a legend of the label type)</FieldLegend>
        <FieldGroup>
          <Sample label="Vertical" value="XY-000-ZZ" />
          <Sample label="Horizontal" value="XY-000-ZZ" orientation="horizontal" />
          <Sample
            label="Responsive: beside from a wide group"
            value="XY-000-ZZ"
            orientation="responsive"
          />
          <CheckSample
            title="Hatches sealed"
            description="A checkbox beside its label and its description."
          />
          <CheckSample title="Hold swept" description="Checked." checked />
        </FieldGroup>
      </FieldSet>
      <FieldDivider>Or</FieldDivider>
      <FieldGroup>
        <ChoiceCard title="Grab discharge" description="A choice in a card, checked." checked />
        <ChoiceCard title="Conveyor discharge" description="A choice in a card, unchecked." />
        <ChoiceCard
          title="Pump discharge"
          description="A choice in a card, checked and disabled: its primary dims."
          checked
          disabled
        />
      </FieldGroup>
      <RadioCards />
      <FieldSet disabled>
        <FieldLegend>A disabled set of fields</FieldLegend>
        <FieldDescription>
          Each field is marked disabled too, so that its label dims (the form does it).
        </FieldDescription>
        <FieldGroup>
          <Sample label="Plate" value="XY-000-ZZ" disabled />
          <CheckSample
            title="Hatches sealed"
            description="Disabled with its set."
            checked
            disabled
          />
        </FieldGroup>
      </FieldSet>
    </div>
  )
}

/**
 * Every part of a field in each theme, on the page and on a surface: a set of fields and
 * its legend (a section title, or the type of a label), a group, a field in each state
 * (empty, filled, described, with one error, a long one, several, disabled), the three
 * orientations, a checkbox beside its content, choice cards (checkboxes, and radios in a
 * radio group), the dividers (plain, and
 * with a text between two lines, on no fill) and a disabled set. Fields stack 16px apart; the parts of a field sit 8px
 * apart. An empty error takes no room but stays in the accessibility tree, as a live
 * region. A responsive field turns horizontal once its group is `md` wide.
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
