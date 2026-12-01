import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@portflow/design-system/atoms/command'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Command',
  component: Command,
  // The stories show every state themselves: no control would change them.
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof Command>

export default meta
type Story = StoryObj<typeof meta>

const LONG_DOOR = 'Door 12, at the far end of the south shed, beside the weighbridge'

/** A command with a border, as it is drawn in a popover. */
function DoorCommand({ initialSearch = '' }: Readonly<{ initialSearch?: string }>) {
  const [search, setSearch] = useState(initialSearch)

  return (
    <Command
      label="Search a door"
      defaultValue="Door 2"
      className="max-w-xs border border-border-strong shadow-overlay"
    >
      <CommandInput placeholder="Search a door" value={search} onValueChange={setSearch} />
      <CommandList label="Doors">
        <CommandEmpty>No door found.</CommandEmpty>
        <CommandGroup heading="North shed">
          <CommandItem>Door 1</CommandItem>
          <CommandItem>Door 2</CommandItem>
          <CommandItem disabled>Door 3 (closed)</CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="South shed">
          <CommandItem>
            Door 7<CommandShortcut>S7</CommandShortcut>
          </CommandItem>
          <CommandItem>{LONG_DOOR}</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  )
}

/**
 * Every state: groups and their headings, a highlighted option (Door 2), a disabled one, a
 * shortcut, a long option that wraps; and a search that leaves no option.
 */
function AllStates() {
  return (
    <div className="flex flex-col gap-4">
      <DoorCommand />
      <DoorCommand initialSearch="crane" />
    </div>
  )
}

/**
 * Every state in each theme, on the page and on a surface. Click a search and use the
 * arrow keys to move the highlight; type to narrow the options.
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
