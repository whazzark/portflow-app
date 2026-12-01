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
        <Checkbox checked="indeterminate" /> Partly on (some of the rows it selects)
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
