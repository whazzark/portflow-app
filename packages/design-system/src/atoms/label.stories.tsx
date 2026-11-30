import type { Meta, StoryObj } from '@storybook/react-vite'
import { useId } from 'react'

import { Checkbox } from '@portflow/design-system/atoms/checkbox'
import { Input } from '@portflow/design-system/atoms/input'
import { Label } from '@portflow/design-system/atoms/label'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Label',
  component: Label,
} satisfies Meta<typeof Label>

export default meta
type Story = StoryObj<typeof meta>

/** Every way a label names its control, enabled and disabled. */
function AllStates() {
  const berth = useId()
  const closedBerth = useId()
  const rainStop = useId()

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor={berth}>Berth</Label>
        <Input id={berth} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={closedBerth} data-disabled>
          Berth, disabled
        </Label>
        <Input id={closedBerth} disabled />
      </div>
      <Label>
        <Checkbox /> Night shift
      </Label>
      <Label>
        <Checkbox disabled /> Closed hold, disabled
      </Label>
      <div className="flex items-start gap-2">
        <Checkbox id={rainStop} disabled className="mt-0.5" />
        <Label htmlFor={rainStop}>Rain stop, disabled, after its control</Label>
      </div>
      <Label className="max-w-60">
        <Checkbox /> Hatches inspected and signed off by the foreman before the first grab
      </Label>
    </div>
  )
}

/** Every state in every theme, on the page and on a surface. */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <AllStates />
      <ThemeMatrixSurface>
        <AllStates />
      </ThemeMatrixSurface>
    </ThemeMatrix>
  ),
}
