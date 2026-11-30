import type { Meta, StoryObj } from '@storybook/react-vite'

import { Checkbox } from '@portflow/design-system/atoms/checkbox'
import { Label } from '@portflow/design-system/atoms/label'

const meta = {
  title: 'Atoms/Checkbox',
  component: Checkbox,
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const WithLabel: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      <Label>
        <Checkbox {...args} /> Night shift
      </Label>
      <Label>
        <Checkbox defaultChecked {...args} /> Rain stop
      </Label>
      <Label>
        <Checkbox disabled {...args} /> Closed hold
      </Label>
    </div>
  ),
}

/** Every state, on the page and on a surface: switch the theme and the density in the toolbar. */
export const States: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-6">
      {['bg-background', 'bg-surface'].map((ground) => (
        <div
          key={ground}
          className={`flex flex-col gap-3 rounded-card border border-border p-4 ${ground}`}
        >
          <Label>
            <Checkbox {...args} /> Off
          </Label>
          <Label>
            <Checkbox defaultChecked {...args} /> On
          </Label>
          <Label>
            <Checkbox disabled {...args} /> Off, disabled
          </Label>
          <Label>
            <Checkbox defaultChecked disabled {...args} /> On, disabled
          </Label>
          <Label>
            <Checkbox aria-invalid {...args} /> Off, invalid
          </Label>
        </div>
      ))}
    </div>
  ),
}

/** A label that wraps, at the width of a phone. */
export const LongLabelOnPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: (args) => (
    <div className="flex flex-col gap-3">
      <Label>
        <Checkbox {...args} /> Include the suspended trucks of every transport company in the list
      </Label>
      <Label>
        <Checkbox defaultChecked {...args} /> Night shift
      </Label>
    </div>
  ),
}
