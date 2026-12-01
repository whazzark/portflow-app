import type { Meta, StoryObj } from '@storybook/react-vite'

import { FieldDivider } from '@portflow/design-system/atoms/field-divider'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Field divider',
  component: FieldDivider,
} satisfies Meta<typeof FieldDivider>

export default meta
type Story = StoryObj<typeof meta>

/** A divider between two placeholder blocks, plain, with a text, with a long text. */
function AllStates() {
  return (
    <div className="flex max-w-sm flex-col gap-4 text-body">
      <p>Hold 1: discharged.</p>
      <FieldDivider />
      <p>Hold 2: discharging.</p>
      <FieldDivider>Or</FieldDivider>
      <p>Hold 3: waiting.</p>
      <FieldDivider>Then the weighing of the truck</FieldDivider>
      <p>Hold 4: closed.</p>
    </div>
  )
}

/**
 * Every state of the divider in each theme, on the page and on a surface: one hairline,
 * and a text between two lines with no fill behind it, so that it is right on either
 * ground. Decorative: a screen reader reads its text only.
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
