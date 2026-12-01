import type { Meta, StoryObj } from '@storybook/react-vite'
import { useId } from 'react'

import { FieldLiveError } from '@portflow/design-system/atoms/field-error'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

// The messages are examples: the messages of a screen come from its schema and its API.

const meta = {
  title: 'Atoms/Field live error',
  component: FieldLiveError,
} satisfies Meta<typeof FieldLiveError>

export default meta
type Story = StoryObj<typeof meta>

type SampleProps = Readonly<{
  caption: string
  message?: string
  errors?: { message: string }[]
}>

/** One error under its caption: the caption stands for the control it describes. */
function Sample({ caption, message, errors }: SampleProps) {
  const id = useId()

  return (
    <div className="flex flex-col gap-2">
      <p className="text-caption text-text-muted">{caption}</p>
      <FieldLiveError id={id} errors={errors}>
        {message}
      </FieldLiveError>
    </div>
  )
}

/** Every state of the error. */
function AllStates() {
  return (
    <div className="flex max-w-sm flex-col gap-4">
      <Sample caption="Empty: takes no room, still a live region" />
      <Sample caption="One message" message="Enter a number" />
      <Sample
        caption="Several messages, each once"
        errors={[
          { message: 'Enter a number' },
          { message: 'Enter a weight above zero' },
          { message: 'Enter a number' },
        ]}
      />
    </div>
  )
}

/**
 * Every state of the live error of a field in each theme, on the page and on a surface:
 * empty (it takes no room but stays in the accessibility tree), one message, several
 * (a list, each message once), in `text-body` and `danger`. It is a polite live region,
 * never an alert.
 */
export const Variants: Story = {
  args: { id: 'field-error' },
  render: () => (
    <ThemeMatrix>
      <AllStates />
      <ThemeMatrixSurface>
        <AllStates />
      </ThemeMatrixSurface>
    </ThemeMatrix>
  ),
}
