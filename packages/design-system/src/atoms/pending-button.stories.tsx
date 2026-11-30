import type { Meta, StoryObj } from '@storybook/react-vite'
import { type ComponentProps, useState } from 'react'

import { PendingButton } from '@portflow/design-system/atoms/pending-button'

const meta = {
  title: 'Atoms/Pending button',
  component: PendingButton,
  args: { children: 'Close the hold', pending: false },
} satisfies Meta<typeof PendingButton>

export default meta
type Story = StoryObj<typeof meta>

export const Idle: Story = {}

export const Pending: Story = { args: { pending: true } }

const VARIANTS = ['default', 'secondary', 'outline', 'ghost', 'destructive'] as const

/** Each variant of the button at rest and while its action runs, side by side. */
export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-col gap-2">
      {VARIANTS.map((variant) => (
        <div key={variant} className="flex flex-wrap gap-2">
          <PendingButton {...args} variant={variant} pending={false} />
          <PendingButton {...args} variant={variant} pending />
        </div>
      ))}
    </div>
  ),
}

/** Runs for two seconds when pressed: shows the passage from rest to pending and back. */
function RunningPendingButton(props: ComponentProps<typeof PendingButton>) {
  const [pending, setPending] = useState(false)

  function run() {
    setPending(true)
    setTimeout(() => setPending(false), 2000)
  }

  return <PendingButton {...props} pending={pending} onClick={run} />
}

export const Running: Story = {
  render: (args) => <RunningPendingButton {...args} />,
}
