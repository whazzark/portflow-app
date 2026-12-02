import type { Meta, StoryObj } from '@storybook/react-vite'
import { ScanLineIcon } from 'lucide-react'
import { useId, type ComponentProps } from 'react'

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from '@portflow/design-system/atoms/input-group'
import { Label } from '@portflow/design-system/atoms/label'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/InputGroup',
  component: InputGroup,
} satisfies Meta<typeof InputGroup>

export default meta
type Story = StoryObj<typeof meta>

type GroupSampleProps = Readonly<
  {
    label: string
    /** The text of the addon: an example, a screen gives its own. */
    addon: string
    align?: 'inline-start' | 'inline-end'
  } & ComponentProps<typeof InputGroupInput>
>

/**
 * An input in a group, named by its label and described by its addon: each copy of the
 * matrix gets its own ids.
 */
function GroupSample({ label, addon, align = 'inline-end', ...props }: GroupSampleProps) {
  const id = useId()

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={`${id}-input`}>{label}</Label>
      <InputGroup>
        <InputGroupInput
          id={`${id}-input`}
          inputMode="decimal"
          aria-describedby={`${id}-addon`}
          className="tabular-nums"
          {...props}
        />
        <InputGroupAddon align={align}>
          <InputGroupText id={`${id}-addon`}>{addon}</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

type ButtonSampleProps = Readonly<{ label: string } & ComponentProps<typeof InputGroupInput>>

/** An input with a button at its end. The icon and the name are examples. */
function ButtonSample({ label, disabled, ...props }: ButtonSampleProps) {
  const id = useId()

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <InputGroup>
        <InputGroupInput id={id} disabled={disabled} {...props} />
        <InputGroupAddon align="inline-end">
          <InputGroupButton aria-label="Scan the ticket" disabled={disabled}>
            <ScanLineIcon aria-hidden />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

/**
 * Every state of the group. Tab through them to see the focus ring of an input, around its
 * group, then that of its button, whose icon darkens when hovered.
 */
function AllStates() {
  return (
    <div className="flex max-w-sm flex-col gap-4">
      <GroupSample label="Gross weight" addon="t" placeholder="0.0" />
      <GroupSample label="Tare" addon="kg" defaultValue="14 250" />
      <GroupSample label="Ticket (addon before the value)" addon="No." align="inline-start" />
      <GroupSample label="Recorded weight (read-only)" addon="t" readOnly defaultValue="28.4" />
      <GroupSample label="Hold weight (disabled)" addon="t" disabled defaultValue="12.0" />
      <GroupSample label="Net weight (invalid)" addon="t" aria-invalid defaultValue="-3" />
      <ButtonSample label="Ticket (a button after the value)" />
      <ButtonSample
        label="Recorded ticket (read-only, its button works)"
        readOnly
        defaultValue="T-0418"
      />
      <ButtonSample label="Ticket (disabled, its button with it)" disabled defaultValue="T-0418" />
      <ButtonSample label="Ticket (invalid)" aria-invalid defaultValue="T" />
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
