import type { Meta, StoryObj } from '@storybook/react-vite'

import { Badge } from '@portflow/design-system/atoms/badge'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Badge',
  component: Badge,
  // The story shows every variant itself: no control would change it.
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

function AllVariants() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge>Active</Badge>
      <Badge variant="secondary">Planned</Badge>
      <Badge variant="success">Available</Badge>
      <Badge variant="warning">Suspended</Badge>
      <Badge variant="info">In progress</Badge>
      <Badge variant="destructive">Refused</Badge>
      <Badge variant="outline">Closed</Badge>
    </div>
  )
}

/** Every variant in each theme, on the page and on a surface, next to a datum. */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <AllVariants />
      <ThemeMatrixSurface>
        <AllVariants />
        <p className="flex flex-wrap items-center gap-2 text-body">
          Truck AB-123-CD <Badge variant="warning">Suspended</Badge>
        </p>
        <p className="flex flex-wrap items-center gap-2 text-body">
          Truck EF-456-GH <Badge variant="success">Available</Badge>
        </p>
      </ThemeMatrixSurface>
    </ThemeMatrix>
  ),
}
