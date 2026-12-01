import type { Meta, StoryObj } from '@storybook/react-vite'
import { PlusIcon, XIcon } from 'lucide-react'

import { Button } from '@portflow/design-system/atoms/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@portflow/design-system/atoms/tooltip'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Button',
  component: Button,
  args: { children: 'Save' },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

const VARIANTS = [
  ['default', 'Primary'],
  ['secondary', 'Secondary'],
  ['outline', 'Outline'],
  ['ghost', 'Ghost'],
  ['destructive', 'Delete'],
  ['link', 'Link'],
] as const

const LONG_LABEL = 'Export the weighings of the discharge as a spreadsheet'

/**
 * Every variant and state: enabled, disabled, with an icon, an icon button, a link, and a
 * label longer than its room, truncated, with the whole label in a tooltip.
 */
function AllVariants() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {VARIANTS.map(([variant, label]) => (
          <Button key={variant} variant={variant}>
            {label}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {VARIANTS.map(([variant, label]) => (
          <Button key={variant} variant={variant} disabled>
            {label}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button>
          <PlusIcon aria-hidden />
          Add a hold
        </Button>
        <Button variant="outline" size="icon" aria-label="Close">
          <XIcon aria-hidden />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Close">
          <XIcon aria-hidden />
        </Button>
        <Button asChild variant="outline">
          <a href="#home">Back to the home page</a>
        </Button>
      </div>
      <div className="max-w-48">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="secondary">{LONG_LABEL}</Button>
          </TooltipTrigger>
          <TooltipContent>{LONG_LABEL}</TooltipContent>
        </Tooltip>
      </div>
    </div>
  )
}

/**
 * Every variant and state in each theme, on the page and on a surface (a card, a dialog):
 * the halo of the focus ring is the page colour.
 */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <AllVariants />
      <ThemeMatrixSurface>
        <AllVariants />
      </ThemeMatrixSurface>
    </ThemeMatrix>
  ),
}
