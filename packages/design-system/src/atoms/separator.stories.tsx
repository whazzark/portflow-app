import type { Meta, StoryObj } from '@storybook/react-vite'

import { Separator } from '@portflow/design-system/atoms/separator'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Separator',
  component: Separator,
} satisfies Meta<typeof Separator>

export default meta
type Story = StoryObj<typeof meta>

/** A horizontal separator between two blocks, and vertical ones between items of a row. */
function AllOrientations() {
  return (
    <div className="flex max-w-sm flex-col gap-3 text-body">
      <p>Hold 1: discharged.</p>
      <Separator />
      <p>Hold 2: discharging.</p>
      <Separator decorative={false} />
      <p>Hold 3: waiting (above, a separator read out as one).</p>
      <div className="flex h-5 items-center gap-3">
        <span>North quay</span>
        <Separator orientation="vertical" />
        <span>Berth 4</span>
        <Separator orientation="vertical" />
        <span>Shift 2</span>
      </div>
    </div>
  )
}

/**
 * Each orientation in each theme, on the page and on a surface: a 1px hairline in the
 * `border` colour. Decorative by default (a screen reader skips it); `decorative={false}`
 * makes it a `separator`.
 */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <AllOrientations />
      <ThemeMatrixSurface>
        <AllOrientations />
      </ThemeMatrixSurface>
    </ThemeMatrix>
  ),
}
