import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from '@portflow/design-system/atoms/button'
import {
  ErrorState,
  ErrorStateActions,
  ErrorStateMessage,
} from '@portflow/design-system/atoms/error-state'

const meta = {
  title: 'Atoms/Error state',
  component: ErrorState,
} satisfies Meta<typeof ErrorState>

export default meta
type Story = StoryObj<typeof meta>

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
