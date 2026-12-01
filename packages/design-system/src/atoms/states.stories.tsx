import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from '@portflow/design-system/atoms/button'
import {
  ErrorState,
  ErrorStateActions,
  ErrorStateMessage,
} from '@portflow/design-system/atoms/error-state'
import {
  LoadingState,
  LoadingStateLabel,
  LoadingStatePlaceholder,
} from '@portflow/design-system/atoms/loading-state'

const meta = {
  title: 'Atoms/States',
  component: LoadingState,
} satisfies Meta<typeof LoadingState>

export default meta
type Story = StoryObj<typeof meta>

export const Loading: Story = {
  render: (args) => (
    <LoadingState {...args}>
      <LoadingStateLabel>Loading…</LoadingStateLabel>
      <LoadingStatePlaceholder />
    </LoadingState>
  ),
}

export const Error: Story = {
  render: () => (
    <ErrorState>
      <ErrorStateMessage>The service cannot be reached. Try again in a moment.</ErrorStateMessage>
      <ErrorStateActions>
        <Button variant="outline">Try again</Button>
      </ErrorStateActions>
    </ErrorState>
  ),
}
