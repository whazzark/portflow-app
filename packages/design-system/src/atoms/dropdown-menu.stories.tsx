import type { Meta, StoryObj } from '@storybook/react-vite'
import { LogOutIcon, Trash2Icon, UserIcon } from 'lucide-react'

import { Button } from '@portflow/design-system/atoms/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@portflow/design-system/atoms/dropdown-menu'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Dropdown menu',
  component: DropdownMenu,
} satisfies Meta<typeof DropdownMenu>

export default meta
type Story = StoryObj<typeof meta>

/** A menu with a label, a group, a disabled item, a separator and a destructive item. */
function AccountMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Account</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>Camille Martin</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <UserIcon aria-hidden />
            Profile
          </DropdownMenuItem>
          <DropdownMenuItem disabled>Preferences (soon)</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <LogOutIcon aria-hidden />
          Log out
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive">
          <Trash2Icon aria-hidden />
          Delete the draft
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/**
 * The trigger in each theme, on the page and on a surface. The menu opens in a portal that
 * takes the theme of the toolbar: open it to see its label, a hovered or focused item
 * (primary fill), a disabled one, the separator and a destructive item (danger, filled
 * with danger when on it). Arrow keys move between the items, Enter runs one, Escape
 * closes the menu and gives the focus back to the trigger.
 */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <AccountMenu />
      <ThemeMatrixSurface>
        <AccountMenu />
      </ThemeMatrixSurface>
    </ThemeMatrix>
  ),
}

/** The menu open, in the theme of the toolbar: what `Variants` shows only on a click. */
export const Open: Story = {
  render: () => (
    <div className="h-72">
      <DropdownMenu defaultOpen modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">Account</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuLabel>Camille Martin</DropdownMenuLabel>
          <DropdownMenuItem>
            <UserIcon aria-hidden />
            Profile
          </DropdownMenuItem>
          <DropdownMenuItem disabled>Preferences (soon)</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <LogOutIcon aria-hidden />
            Log out
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive">
            <Trash2Icon aria-hidden />
            Delete the draft
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  ),
}
