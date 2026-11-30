import type { Meta, StoryObj } from '@storybook/react-vite'
import { useId } from 'react'

import { Label } from '@portflow/design-system/atoms/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@portflow/design-system/atoms/select'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Select',
  component: Select,
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

const LONG_BERTH = 'North quay, berth 4, beside the grain silos of the bulk terminal'

type BerthFieldProps = Readonly<{
  label: string
  defaultValue?: string
  disabled?: boolean
  invalid?: boolean
}>

/** One select and its label; its list holds a selected, a closed and a long option. */
function BerthField({ label, defaultValue, disabled, invalid }: BerthFieldProps) {
  const id = useId()

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Select defaultValue={defaultValue} disabled={disabled}>
        <SelectTrigger id={id} aria-invalid={invalid} className="w-full">
          <SelectValue placeholder="Choose a berth" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="north">North quay</SelectItem>
          <SelectItem value="south">South quay</SelectItem>
          <SelectItem value="west" disabled>
            West quay (closed)
          </SelectItem>
          <SelectItem value="long">{LONG_BERTH}</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

/** Every state of the trigger. */
function AllStates() {
  return (
    <div className="flex max-w-xs flex-col gap-3">
      <BerthField label="Placeholder" />
      <BerthField label="With a value" defaultValue="south" />
      <BerthField label="Long value" defaultValue="long" />
      <BerthField label="Disabled" disabled />
      <BerthField label="Disabled, with a value" defaultValue="south" disabled />
      <BerthField label="Invalid" invalid />
      <BerthField label="Invalid, with a value" defaultValue="south" invalid />
    </div>
  )
}

/**
 * Every state of the trigger in each theme, on the page and on a surface. Hover a trigger
 * to darken its border, Tab to it to see its focus ring. Its list opens in a portal and
 * takes the theme of the toolbar: open "With a value" to see the selected option (a
 * check), the highlighted one (primary fill), a disabled one and a long one.
 */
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

export const WithLabel: Story = {
  render: (args) => (
    <div className="flex max-w-sm flex-col gap-2">
      <Label htmlFor="berth">Berth</Label>
      <Select {...args}>
        <SelectTrigger id="berth" className="w-full">
          <SelectValue placeholder="Choose a berth" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="north">North quay</SelectItem>
          <SelectItem value="south">South quay</SelectItem>
          <SelectItem value="east">East quay</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
}
