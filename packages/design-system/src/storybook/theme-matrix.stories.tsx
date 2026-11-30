import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from '@portflow/design-system/atoms/button'
import { Input } from '@portflow/design-system/atoms/input'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Storybook/ThemeMatrix',
  component: ThemeMatrix,
  parameters: {
    docs: {
      description: {
        component:
          'The helper of the `Variants` story of every component. Each panel renders right whatever the theme and density of the toolbar.',
      },
    },
  },
} satisfies Meta<typeof ThemeMatrix>

export default meta
type Story = StoryObj<typeof meta>

/**
 * What a `Variants` story looks like: the variants on the page, then on a surface. The
 * outlined button and the input take `dark:` classes, which follow the panel.
 */
export const Example: Story = {
  args: { children: null },
  render: () => (
    <ThemeMatrix>
      <div className="flex flex-wrap gap-2">
        <Button>Primary</Button>
        <Button variant="outline">Outline</Button>
        <Input aria-label="Reference" placeholder="Reference" className="w-40" />
      </div>
      <ThemeMatrixSurface>
        <div className="flex flex-wrap gap-2">
          <Button>Primary</Button>
          <Button variant="outline">Outline</Button>
          <Input aria-label="Reference on a surface" placeholder="Reference" className="w-40" />
        </div>
      </ThemeMatrixSurface>
    </ThemeMatrix>
  ),
}
