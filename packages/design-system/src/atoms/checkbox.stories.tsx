import type { Meta, StoryObj } from '@storybook/react-vite'

import { Checkbox } from '@portflow/design-system/atoms/checkbox'
import { Label } from '@portflow/design-system/atoms/label'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Checkbox',
  component: Checkbox,
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

/** Every state of the checkbox. */
function AllStates() {
  return (
    <div className="flex flex-col gap-3">
      <Label>
        <Checkbox /> Off
      </Label>
      <Label>
        <Checkbox defaultChecked /> On
      </Label>
      <Label>
        <Checkbox disabled /> Off, disabled
      </Label>
      <Label>
        <Checkbox defaultChecked disabled /> On, disabled
      </Label>
      <Label>
        <Checkbox aria-invalid /> Off, invalid
      </Label>
    </div>
  )
}

/** Every state in every theme, on the page and on a surface. */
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

export const WithLabel: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      <Label>
        <Checkbox {...args} /> Night shift
      </Label>
      <Label>
        <Checkbox defaultChecked {...args} /> Rain stop
      </Label>
      <Label>
        <Checkbox disabled {...args} /> Closed hold
      </Label>
    </div>
  ),
}

/** A label that wraps, at the width of a phone. */
export const LongLabelOnPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: (args) => (
    <div className="flex flex-col gap-3">
      <Label>
        <Checkbox {...args} /> Include the suspended trucks of every transport company in the list
      </Label>
      <Label>
        <Checkbox defaultChecked {...args} /> Night shift
      </Label>
    </div>
  ),
}
