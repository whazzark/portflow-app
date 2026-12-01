import type { Meta, StoryObj } from '@storybook/react-vite'
import { useId } from 'react'

import { Label } from '@portflow/design-system/atoms/label'
import { RadioGroup, RadioGroupItem } from '@portflow/design-system/atoms/radio-group'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Radio group',
  component: RadioGroup,
} satisfies Meta<typeof RadioGroup>

export default meta
type Story = StoryObj<typeof meta>

type SampleProps = Readonly<{
  caption: string
  defaultValue?: string
  disabled?: boolean
  invalid?: boolean
  closed?: boolean
}>

/** One group of placeholder choices, named by its caption. */
function Sample({ caption, defaultValue, disabled, invalid, closed = false }: SampleProps) {
  const id = useId()

  return (
    <div className="flex flex-col gap-2">
      <p id={id} className="text-label">
        {caption}
      </p>
      <RadioGroup
        aria-labelledby={id}
        defaultValue={defaultValue}
        disabled={disabled}
        aria-invalid={invalid || undefined}
      >
        <Label>
          <RadioGroupItem value="grab" /> Grab
        </Label>
        <Label>
          <RadioGroupItem value="conveyor" /> Conveyor
        </Label>
        <Label>
          <RadioGroupItem value="pump" disabled={closed} /> Pump{closed ? ' (unavailable)' : ''}
        </Label>
      </RadioGroup>
    </div>
  )
}

/** Every state of a radio group. */
function AllStates() {
  return (
    <div className="flex flex-col gap-6">
      <Sample caption="Nothing chosen" />
      <Sample caption="One chosen, one choice unavailable" defaultValue="conveyor" closed />
      <Sample caption="Invalid" invalid />
      <Sample caption="Disabled, one chosen" defaultValue="grab" disabled />
    </div>
  )
}

/**
 * Every state of a radio group in each theme, on the page and on a surface: nothing
 * chosen, one chosen beside an unavailable choice, invalid (each circle in `danger`),
 * disabled. Tab reaches the group, the arrows move the choice; the focus ring stands
 * apart from a chosen circle. Choices stand 12px apart: the 24px circle of WCAG 2.5.8
 * centred on each row stays clear of the next one.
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
