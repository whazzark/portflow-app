import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ReactNode } from 'react'

import { Button } from '@portflow/design-system/atoms/button'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@portflow/design-system/atoms/popover'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Popover',
  component: Popover,
  // The stories show every state themselves: no control would change them.
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>

type OpenPopoverProps = Readonly<{ label: string; children: ReactNode }>

/**
 * A popover held open and drawn inside the panel of its theme: its portal renders into the
 * stage, under the `data-theme` of the panel, where the body would take the theme of the
 * toolbar. It keeps its side and does not take the focus, so that the page does not scroll
 * to it.
 */
function OpenPopover({ label, children }: OpenPopoverProps) {
  const [stage, setStage] = useState<HTMLDivElement | null>(null)

  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-caption text-text-muted">{label}</figcaption>
      <div ref={setStage} className="flex pb-44">
        <Popover open>
          <PopoverTrigger asChild>
            <Button variant="outline">Filters</Button>
          </PopoverTrigger>
          {stage && (
            <PopoverContent
              aria-label="Filters"
              container={stage}
              side="bottom"
              align="start"
              avoidCollisions={false}
              onOpenAutoFocus={(event) => event.preventDefault()}
            >
              {children}
            </PopoverContent>
          )}
        </Popover>
      </div>
    </figure>
  )
}

/** The popover open: a title, a description and an action. */
function AllStates() {
  return (
    <OpenPopover label="Open, below its trigger">
      <div className="flex flex-col gap-4">
        <PopoverHeader>
          <PopoverTitle>Filters</PopoverTitle>
          <PopoverDescription>Narrow the list of rotations.</PopoverDescription>
        </PopoverHeader>
        <Button className="self-start">Apply</Button>
      </div>
    </OpenPopover>
  )
}

/** Every state in each theme, on the page and on a surface (a card, a table). */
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

/**
 * The real popover, in the theme of the toolbar: Enter or a click opens it and moves the
 * focus into it; Escape or a click outside closes it and gives the focus back.
 */
export const OpenAndClose: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Filters</Button>
      </PopoverTrigger>
      <PopoverContent aria-label="Filters" align="start">
        <div className="flex flex-col gap-4">
          <PopoverHeader>
            <PopoverTitle>Filters</PopoverTitle>
            <PopoverDescription>Narrow the list of rotations.</PopoverDescription>
          </PopoverHeader>
          <Button className="self-start">Apply</Button>
        </div>
      </PopoverContent>
    </Popover>
  ),
}
