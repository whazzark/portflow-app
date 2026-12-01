import type { Meta, StoryObj } from '@storybook/react-vite'
import { useId, type ComponentProps } from 'react'

import { Input } from '@portflow/design-system/atoms/input'
import { Label } from '@portflow/design-system/atoms/label'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Input',
  component: Input,
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

type LabelledInputProps = Readonly<{ label: string } & ComponentProps<typeof Input>>

/** An input named by its label: each copy of the matrix gets its own id. */
function LabelledInput({ label, ...props }: LabelledInputProps) {
  const id = useId()

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} {...props} />
    </div>
  )
}

/** Every state of the input. Tab through them to see the focus ring. */
function AllStates() {
  return (
    <div className="flex max-w-sm flex-col gap-4">
      <LabelledInput label="Vessel" placeholder="Name of the vessel" />
      <LabelledInput label="Truck" defaultValue="AB-123-CD" />
      <LabelledInput label="Reference (read-only)" readOnly defaultValue="DSC-0412" />
      <LabelledInput label="Berth (disabled)" disabled placeholder="Choose a berth first" />
      <LabelledInput label="Hold (disabled)" disabled defaultValue="Hold 3" />
      <LabelledInput label="Gross weight (invalid)" aria-invalid defaultValue="-3" />
      <LabelledInput label="Weighing ticket (file)" type="file" />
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
