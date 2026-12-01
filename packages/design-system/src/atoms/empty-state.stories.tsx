import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ComponentProps } from 'react'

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

type AllEmptyStatesProps = Readonly<Pick<ComponentProps<typeof EmptyState>, 'variant'>>

/**
 * Every composition an empty state takes: a title alone, with a description, with the
 * action that fills it, the filtered case, several actions, text that wraps, a word
 * longer than the width, and an `h3` title inside a section. `plain` ones are parted by a
 * hairline, as the sections of one card would be.
 */
function AllEmptyStates({ variant }: AllEmptyStatesProps) {
  return (
    <div className={variant === 'plain' ? 'flex flex-col divide-y' : 'flex flex-col gap-4'}>
      <EmptyState variant={variant}>
        <EmptyStateTitle>No downtime yet</EmptyStateTitle>
      </EmptyState>
      <EmptyState variant={variant}>
        <EmptyStateTitle>No rotation yet</EmptyStateTitle>
        <EmptyStateDescription>Rotations appear here once the shift starts.</EmptyStateDescription>
      </EmptyState>
      <EmptyState variant={variant}>
        <EmptyStateTitle>No vessel yet</EmptyStateTitle>
        <EmptyStateDescription>Vessels appear here once announced.</EmptyStateDescription>
        <EmptyStateActions>
          <Button>Announce a vessel</Button>
        </EmptyStateActions>
      </EmptyState>
      <EmptyState variant={variant}>
        <EmptyStateTitle>No vessel matches these filters</EmptyStateTitle>
        <EmptyStateDescription>Try another status or a wider date range.</EmptyStateDescription>
        <EmptyStateActions>
          <Button variant="outline">Change the filters</Button>
        </EmptyStateActions>
      </EmptyState>
      <EmptyState variant={variant}>
        <EmptyStateTitle>No shift yet</EmptyStateTitle>
        <EmptyStateDescription>
          Plan the shifts of the discharge, or copy those of the last one.
        </EmptyStateDescription>
        <EmptyStateActions>
          <Button>Plan a shift</Button>
          <Button variant="outline">Copy the last shifts</Button>
        </EmptyStateActions>
      </EmptyState>
      <EmptyState variant={variant}>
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
      <EmptyState variant={variant}>
        <EmptyStateTitle>No rotation matches ROTATION_2026_0042_0117_0003_LOADED</EmptyStateTitle>
        <EmptyStateDescription>
          Nothing matches DISCHARGE_2026_0042_ROTATION_0117_EFFECTIVE_LOADED_WEIGHING.
        </EmptyStateDescription>
      </EmptyState>
      <EmptyState variant={variant}>
        <EmptyStateTitle asChild>
          <h3>No downtime on this shift</h3>
        </EmptyStateTitle>
        <EmptyStateDescription>Downtimes appear here once declared.</EmptyStateDescription>
        <EmptyStateActions>
          <Button variant="outline">Declare a downtime</Button>
        </EmptyStateActions>
      </EmptyState>
    </div>
  )
}

/**
 * Every composition in every theme: on the page, the default dashed box; on a surface,
 * `plain`, with no box of its own.
 */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <AllEmptyStates />
      <ThemeMatrixSurface>
        <AllEmptyStates variant="plain" />
      </ThemeMatrixSurface>
    </ThemeMatrix>
  ),
}
