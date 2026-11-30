import type { Meta, StoryObj } from '@storybook/react-vite'

import { Badge } from '@portflow/design-system/atoms/badge'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Storybook/ThemeMatrix',
  component: ThemeMatrix,
  parameters: {
    docs: {
      description: {
        component:
          'The helper of the `Variants` story of every component. Each panel renders right whatever the theme of the toolbar.',
      },
    },
  },
} satisfies Meta<typeof ThemeMatrix>

export default meta
type Story = StoryObj<typeof meta>

/** What a `Variants` story looks like: the variants on the page, then on a surface. */
export const Example: Story = {
  args: { children: null },
  render: () => (
    <ThemeMatrix>
      <div className="flex flex-wrap gap-2">
        <Badge>Open</Badge>
        <Badge variant="secondary">Planned</Badge>
        <Badge variant="outline">Closed</Badge>
      </div>
      <ThemeMatrixSurface>
        <p className="text-body">Text on a surface</p>
        <p className="text-body text-text-muted">Secondary text on a surface</p>
        <div className="flex flex-wrap gap-2">
          <Badge>Open</Badge>
          <Badge variant="secondary">Planned</Badge>
          <Badge variant="outline">Closed</Badge>
        </div>
      </ThemeMatrixSurface>
    </ThemeMatrix>
  ),
}
