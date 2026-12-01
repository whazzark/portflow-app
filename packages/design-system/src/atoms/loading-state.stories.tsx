import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  LoadingState,
  LoadingStateLabel,
  LoadingStatePlaceholder,
} from '@portflow/design-system/atoms/loading-state'
import { Skeleton } from '@portflow/design-system/atoms/skeleton'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Loading state',
  component: LoadingState,
} satisfies Meta<typeof LoadingState>

export default meta
type Story = StoryObj<typeof meta>

/** The placeholder with no shape given: three lines. */
function DefaultLoading() {
  return (
    <LoadingState>
      <LoadingStateLabel>Loading…</LoadingStateLabel>
      <LoadingStatePlaceholder />
    </LoadingState>
  )
}

/** A placeholder shaped like the content it stands for: a title line and two rows. */
function ShapedLoading() {
  return (
    <LoadingState>
      <LoadingStateLabel>Loading…</LoadingStateLabel>
      <LoadingStatePlaceholder>
        <Skeleton className="h-control w-1/3" />
        <Skeleton className="h-control w-full" />
        <Skeleton className="h-control w-full" />
      </LoadingStatePlaceholder>
    </LoadingState>
  )
}

/** Both placeholders in every theme, on the page and on a surface. */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <DefaultLoading />
      <ShapedLoading />
      <ThemeMatrixSurface>
        <DefaultLoading />
      </ThemeMatrixSurface>
      <ThemeMatrixSurface>
        <ShapedLoading />
      </ThemeMatrixSurface>
    </ThemeMatrix>
  ),
}
