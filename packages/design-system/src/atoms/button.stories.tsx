import type { Meta, StoryObj } from '@storybook/react-vite'
import { PlusIcon, XIcon } from 'lucide-react'

import { Button } from '@portflow/design-system/atoms/button'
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

/** Every variant and state: enabled, disabled, with an icon, an icon button, a link. */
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

/** At a phone width: the buttons of a screen, stacked. */
export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: () => (
    <ThemeMatrix>
      <div className="flex flex-col gap-2">
        <Button>Close the hold</Button>
        <Button variant="outline">Cancel</Button>
        <Button variant="destructive">Delete the weighing</Button>
      </div>
    </ThemeMatrix>
  ),
}

/**
 * One button that follows the theme of the toolbar, driven by the controls. The
 * end-to-end test switches the toolbar on it: it stays out of the matrix.
 */
export const Default: Story = {}
