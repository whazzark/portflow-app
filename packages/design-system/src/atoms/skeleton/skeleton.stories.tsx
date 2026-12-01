import type { Meta, StoryObj } from '@storybook/react-vite'

import { Skeleton } from '@portflow/design-system/atoms/skeleton'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Skeleton',
  component: Skeleton,
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof meta>

/** The shapes the loading state gives a skeleton: lines of a control's height. */
function AllShapes() {
  return (
    <div aria-hidden className="flex flex-col gap-2">
      <Skeleton className="h-control w-full" />
      <Skeleton className="h-control w-2/3" />
    </div>
  )
}

/** Every shape in every theme, on the page and on a surface. */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <AllShapes />
      <ThemeMatrixSurface>
        <AllShapes />
      </ThemeMatrixSurface>
    </ThemeMatrix>
  ),
}
