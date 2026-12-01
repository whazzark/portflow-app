import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ComponentProps } from 'react'

import { Button } from '@portflow/design-system/atoms/button'
import {
  ErrorState,
  ErrorStateActions,
  ErrorStateMessage,
  ErrorStateTitle,
} from '@portflow/design-system/atoms/error-state'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Error state',
  component: ErrorState,
} satisfies Meta<typeof ErrorState>

export default meta
type Story = StoryObj<typeof meta>

type AllErrorStatesProps = Readonly<Pick<ComponentProps<typeof ErrorState>, 'variant'>>

/**
 * Every composition an error state takes: a message and a retry (the error of a route),
 * with a title, several actions, text that wraps, a word longer than the width, and an
 * `h3` title inside a section. `plain` ones are parted by a hairline, as the sections of
 * one card would be.
 */
function AllErrorStates({ variant }: AllErrorStatesProps) {
  return (
    <div className={variant === 'plain' ? 'flex flex-col divide-y' : 'flex flex-col gap-4'}>
      <ErrorState variant={variant}>
        <ErrorStateMessage>The service cannot be reached. Try again in a moment.</ErrorStateMessage>
        <ErrorStateActions>
          <Button variant="outline">Try again</Button>
        </ErrorStateActions>
      </ErrorState>
      <ErrorState variant={variant}>
        <ErrorStateTitle>The vessels cannot be read</ErrorStateTitle>
        <ErrorStateMessage>The service cannot be reached. Try again in a moment.</ErrorStateMessage>
        <ErrorStateActions>
          <Button variant="outline">Try again</Button>
        </ErrorStateActions>
      </ErrorState>
      <ErrorState variant={variant}>
        <ErrorStateTitle>The shifts cannot be read</ErrorStateTitle>
        <ErrorStateMessage>
          Your session has ended. Sign in again, or try again if you are still signed in.
        </ErrorStateMessage>
        <ErrorStateActions>
          <Button variant="outline">Try again</Button>
          <Button variant="ghost">Sign in again</Button>
        </ErrorStateActions>
      </ErrorState>
      <ErrorState variant={variant}>
        <ErrorStateTitle>
          The weighings recorded on this weighing area since the shift started this morning cannot
          be read
        </ErrorStateTitle>
        <ErrorStateMessage>
          The weighing area did not answer in time. Weighings are kept on the weighing area until
          they are read: none is lost. Try again in a moment, or check that the weighing area is
          connected.
        </ErrorStateMessage>
        <ErrorStateActions>
          <Button variant="outline">Try again</Button>
        </ErrorStateActions>
      </ErrorState>
      <ErrorState variant={variant}>
        <ErrorStateTitle>ROTATION_2026_0042_0117_0003_LOADED cannot be read</ErrorStateTitle>
        <ErrorStateMessage>
          No rotation is known as DISCHARGE_2026_0042_ROTATION_0117_EFFECTIVE_LOADED_WEIGHING.
        </ErrorStateMessage>
      </ErrorState>
      <ErrorState variant={variant}>
        <ErrorStateTitle asChild>
          <h3>The downtimes of this shift cannot be read</h3>
        </ErrorStateTitle>
        <ErrorStateMessage>The service cannot be reached. Try again in a moment.</ErrorStateMessage>
        <ErrorStateActions>
          <Button variant="outline">Try again</Button>
        </ErrorStateActions>
      </ErrorState>
    </div>
  )
}

/**
 * Every composition in every theme: on the page, the default box bordered in danger; on
 * a surface, `plain`, with no box of its own.
 */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <AllErrorStates />
      <ThemeMatrixSurface>
        <AllErrorStates variant="plain" />
      </ThemeMatrixSurface>
    </ThemeMatrix>
  ),
}
