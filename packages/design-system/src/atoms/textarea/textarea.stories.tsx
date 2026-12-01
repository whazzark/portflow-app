import type { Meta, StoryObj } from '@storybook/react-vite'
import { useId, type ComponentProps } from 'react'

import { Label } from '@portflow/design-system/atoms/label'
import { Textarea } from '@portflow/design-system/atoms/textarea'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

// The labels and texts are examples: the labels of a screen come from its approved mock-up.
const meta = {
  title: 'Atoms/Textarea',
  component: Textarea,
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

type LabelledTextareaProps = Readonly<{ label: string } & ComponentProps<typeof Textarea>>

/** A textarea named by its label: each copy of the matrix gets its own id. */
function LabelledTextarea({ label, ...props }: LabelledTextareaProps) {
  const id = useId()

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Textarea id={id} {...props} />
    </div>
  )
}

const LONG_TEXT =
  'Discharge stopped twice for rain in the afternoon. The grab of crane 2 was changed before the last hold. The hatches were closed and sealed after the final draft survey, and the quay was swept.'

/** Every state of the textarea. Tab through them to see the focus ring. */
function AllStates() {
  return (
    <div className="flex max-w-sm flex-col gap-4">
      <LabelledTextarea label="Comment" placeholder="What happened, in a few words" />
      <LabelledTextarea label="Note" defaultValue="Hold 2 swept." />
      <LabelledTextarea label="Comment (long: it grows with its text)" defaultValue={LONG_TEXT} />
      <LabelledTextarea
        label="Closure (read-only)"
        readOnly
        defaultValue="Closed after the last grab."
      />
      <LabelledTextarea label="Note (disabled)" disabled placeholder="Choose a reason first" />
      <LabelledTextarea label="Remark (disabled)" disabled defaultValue="Rain on the quay." />
      <LabelledTextarea label="Reason (invalid)" aria-invalid />
    </div>
  )
}

/**
 * Every state in every theme, on the page and on a surface. A textarea takes the width
 * its column gives it, here at most 384px (`max-w-sm`): at a phone width it fills its
 * panel. Drag its corner to make it taller.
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
