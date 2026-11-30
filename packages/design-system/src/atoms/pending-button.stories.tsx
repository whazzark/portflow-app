import type { Meta, StoryObj } from '@storybook/react-vite'

import { PendingButton } from '@portflow/design-system/atoms/pending-button'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Pending button',
  component: PendingButton,
  args: { children: 'Close the hold', pending: false },
} satisfies Meta<typeof PendingButton>

export default meta
type Story = StoryObj<typeof meta>

const VARIANTS = ['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'] as const

/** Each variant at rest, while its action runs, and disabled for another reason. */
function AllVariants() {
  return (
    <div className="flex flex-col gap-2">
      {VARIANTS.map((variant) => (
        <div key={variant} className="flex flex-wrap gap-2">
          <PendingButton variant={variant} pending={false}>
            Close the hold
          </PendingButton>
          <PendingButton variant={variant} pending>
            Close the hold
          </PendingButton>
          <PendingButton variant={variant} pending={false} disabled>
            Close the hold
          </PendingButton>
        </div>
      ))}
    </div>
  )
}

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
