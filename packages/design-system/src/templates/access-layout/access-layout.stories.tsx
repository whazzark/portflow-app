import type { Meta, StoryObj } from '@storybook/react-vite'
import { useId } from 'react'

import { Button } from '@portflow/design-system/atoms/button'
import { Input } from '@portflow/design-system/atoms/input'
import { Label } from '@portflow/design-system/atoms/label'
import { ThemeMatrix } from '@portflow/design-system/storybook/theme-matrix'
import {
  AccessLayout,
  AccessLayoutColumn,
  AccessLayoutDescription,
  AccessLayoutProduct,
  AccessLayoutTitle,
} from '@portflow/design-system/templates/access-layout'

const meta = {
  title: 'Templates/Access layout',
  component: AccessLayout,
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta<typeof AccessLayout>

export default meta
type Story = StoryObj<typeof meta>

type SampleProps = Readonly<{ withText?: boolean }>

// The words are a placeholder: the content of each screen belongs to its spec and mock-up.
function Sample({ withText = true }: SampleProps) {
  // One id per panel: `ThemeMatrix` renders the sample once per theme on the same page.
  const fieldId = useId()

  return (
    <AccessLayout className="min-h-0 p-0 md:p-0">
      <AccessLayoutProduct>Portflow</AccessLayoutProduct>
      <AccessLayoutColumn>
        {withText ? (
          <>
            <AccessLayoutTitle>Title of the screen</AccessLayoutTitle>
            <AccessLayoutDescription>A short description of the screen.</AccessLayoutDescription>
            <div className="flex flex-col gap-2">
              <Label htmlFor={fieldId}>Field</Label>
              <Input id={fieldId} />
            </div>
            <Button>Action</Button>
          </>
        ) : (
          <p className="text-body">A message with no title and no description.</p>
        )}
      </AccessLayoutColumn>
    </AccessLayout>
  )
}

/**
 * The frame in each theme, with a title, a description and a form, then with a message
 * only. The panels give the layout no height: `On the page` shows it centred in the window.
 */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <Sample />
      <Sample withText={false} />
    </ThemeMatrix>
  ),
}

/** The layout on the whole window, in the theme of the toolbar, from a phone to a desktop. */
export const OnThePage: Story = {
  render: () => (
    <AccessLayout>
      <AccessLayoutProduct>Portflow</AccessLayoutProduct>
      <AccessLayoutColumn>
        <AccessLayoutTitle>Title of the screen</AccessLayoutTitle>
        <AccessLayoutDescription>A short description of the screen.</AccessLayoutDescription>
        <div className="flex flex-col gap-2">
          <Label htmlFor="page-field">Field</Label>
          <Input id="page-field" />
        </div>
        <Button>Action</Button>
      </AccessLayoutColumn>
    </AccessLayout>
  ),
}
