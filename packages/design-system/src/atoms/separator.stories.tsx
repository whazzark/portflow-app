import type { Meta, StoryObj } from '@storybook/react-vite'

import { Separator } from '@portflow/design-system/atoms/separator'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Separator',
  component: Separator,
  // The story shows both orientations itself: no control would change it.
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof Separator>

export default meta
type Story = StoryObj<typeof meta>

function AllVariants() {
  return (
    <div className="flex flex-col gap-3 text-body">
      <p>Hold 3</p>
      <Separator />
      <p className="text-text-muted">Discharge in progress, 12 weighings.</p>
      <div className="flex h-5 items-center gap-3">
        <span>Vessels</span>
        <Separator orientation="vertical" />
        <span>Discharges</span>
        <Separator orientation="vertical" />
        <span>Weighings</span>
      </div>
    </div>
  )
}

/** Horizontal and vertical, in each theme, on the page and on a surface. */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <AllVariants />
      <ThemeMatrixSurface>
        <AllVariants />
      </ThemeMatrixSurface>
    </ThemeMatrix>
  ),
}
