import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from '@portflow/design-system/atoms/button'
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateTitle,
} from '@portflow/design-system/atoms/empty-state'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Empty state',
  component: EmptyState,
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj<typeof meta>

/**
 * Every composition an empty state takes: a title alone, with a description, with the
 * action that fills it, the filtered case, several actions, text that wraps, and
 * a word longer than the width.
 */
function AllEmptyStates() {
  return (
    <div className="flex flex-col gap-4">
      <EmptyState>
        <EmptyStateTitle>No downtime yet</EmptyStateTitle>
      </EmptyState>
      <EmptyState>
        <EmptyStateTitle>No rotation yet</EmptyStateTitle>
        <EmptyStateDescription>Rotations appear here once the shift starts.</EmptyStateDescription>
      </EmptyState>
      <EmptyState>
        <EmptyStateTitle>No vessel yet</EmptyStateTitle>
        <EmptyStateDescription>Vessels appear here once announced.</EmptyStateDescription>
        <EmptyStateActions>
          <Button>Announce a vessel</Button>
        </EmptyStateActions>
      </EmptyState>
      <EmptyState>
        <EmptyStateTitle>No vessel matches these filters</EmptyStateTitle>
        <EmptyStateDescription>Try another status or a wider date range.</EmptyStateDescription>
        <EmptyStateActions>
          <Button variant="outline">Change the filters</Button>
        </EmptyStateActions>
      </EmptyState>
      <EmptyState>
        <EmptyStateTitle>No shift yet</EmptyStateTitle>
        <EmptyStateDescription>
          Plan the shifts of the discharge, or copy those of the last one.
        </EmptyStateDescription>
        <EmptyStateActions>
          <Button>Plan a shift</Button>
          <Button variant="outline">Copy the last shifts</Button>
        </EmptyStateActions>
      </EmptyState>
      <EmptyState>
        <EmptyStateTitle>
          No weighing has been recorded on this weighing area since the shift started this morning
        </EmptyStateTitle>
        <EmptyStateDescription>
          Weighings recorded on the weighing area appear here as soon as they are received. If a
          truck has left the dock and nothing shows, check that the weighing area is connected.
        </EmptyStateDescription>
        <EmptyStateActions>
          <Button variant="outline">Enter a weighing by hand</Button>
        </EmptyStateActions>
      </EmptyState>
      <EmptyState>
        <EmptyStateTitle>No rotation matches ROTATION-2026-0042-0117-0003-LOADED</EmptyStateTitle>
        <EmptyStateDescription>
          Nothing matches DISCHARGE-2026-0042-ROTATION-0117-EFFECTIVE-LOADED-WEIGHING.
        </EmptyStateDescription>
      </EmptyState>
    </div>
  )
}

/** Every composition in every theme, on the page and on a surface. */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <AllEmptyStates />
      <ThemeMatrixSurface>
        <AllEmptyStates />
      </ThemeMatrixSurface>
    </ThemeMatrix>
  ),
}
