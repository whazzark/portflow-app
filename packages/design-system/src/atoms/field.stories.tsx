import type { Meta, StoryObj } from '@storybook/react-vite'
import { useId } from 'react'

import { Field, FieldError, FieldGroup, FieldLabel } from '@portflow/design-system/atoms/field'
import { Input } from '@portflow/design-system/atoms/input'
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
  error?: string
  disabled?: boolean
}>

/** One field: its label, its input and its error, tied by their ids. */
function Sample({ label, value, error, disabled = false }: SampleProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <Field data-disabled={disabled ? 'true' : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        defaultValue={value}
        disabled={disabled}
        aria-invalid={error === undefined ? undefined : true}
        aria-describedby={error === undefined ? undefined : errorId}
      />
      <FieldError id={errorId}>{error}</FieldError>
    </Field>
  )
}

/** Every state of a field, stacked by a group of fields. */
function AllStates() {
  return (
    <FieldGroup className="max-w-sm">
      <Sample label="Truck" />
      <Sample label="Truck (filled)" value="XY-000-ZZ" />
      <Sample label="Gross weight (t)" value="abc" error="Enter a number" />
      <Sample
        label="Gross weight (t), a long error"
        value="9999"
        error="This weight is above the maximum the weighbridge records. Weigh the truck again."
      />
      <Sample label="Hold (disabled)" value="Hold 3" disabled />
    </FieldGroup>
  )
}

/**
 * Every state of a field in each theme, on the page and on a surface: empty, filled, with
 * an error (a short one, a long one that wraps), and disabled (its label dims). The fields
 * stack 16px apart; a label, its input and its error sit 8px apart. An empty error takes no
 * room but stays in the accessibility tree, as a live region.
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
