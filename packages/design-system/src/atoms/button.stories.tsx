import type { Meta, StoryObj } from '@storybook/react-vite'
import { PlusIcon, XIcon } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

import { Button } from '@portflow/design-system/atoms/button'
import {
  DENSITIES,
  type Density,
  type Theme,
  THEMES,
} from '@portflow/design-system/styles/constants'

type PanelProps = Readonly<{ theme: Theme; density: Density; children: ReactNode }>

function Panel({ theme, density, children }: PanelProps) {
  return (
    <section
      data-theme={theme}
      data-density={density}
      aria-label={`${theme} theme, ${density} density`}
      className="flex min-w-0 flex-col gap-3 rounded-card border bg-background p-4 text-text"
    >
      <h2 className="text-caption text-text-muted">
        {theme} theme, {density} density
      </h2>
      {children}
    </section>
  )
}

type ThemesAndDensitiesGridProps = Readonly<{ children: ReactNode }>

/**
 * The same content in each theme and density, side by side. The `dark:` classes also follow
 * the theme of the document: keep the light theme in the toolbar to see every panel right.
 */
function ThemesAndDensitiesGrid({ children }: ThemesAndDensitiesGridProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {THEMES.flatMap((theme) =>
        DENSITIES.map((density) => (
          <Panel key={`${theme}-${density}`} theme={theme} density={density}>
            {children}
          </Panel>
        )),
      )}
    </div>
  )
}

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

type VariantRowProps = Readonly<Pick<ComponentProps<typeof Button>, 'disabled'>>

function VariantRow({ disabled }: VariantRowProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {VARIANTS.map(([variant, label]) => (
        <Button key={variant} variant={variant} disabled={disabled}>
          {label}
        </Button>
      ))}
    </div>
  )
}

/**
 * One button that follows the theme and the density of the toolbar, driven by the
 * controls. The end-to-end test switches the toolbar on it: it stays out of the grid.
 */
export const Default: Story = {}

export const Variants: Story = {
  render: (args) => (
    <ThemesAndDensitiesGrid>
      <div className="flex flex-wrap gap-2">
        <Button {...args}>Primary</Button>
        <Button {...args} variant="secondary">
          Secondary
        </Button>
        <Button {...args} variant="outline">
          Outline
        </Button>
        <Button {...args} variant="ghost">
          Ghost
        </Button>
        <Button {...args} variant="destructive">
          Delete
        </Button>
        <Button {...args} variant="link">
          Link
        </Button>
        <Button {...args} disabled>
          Disabled
        </Button>
      </div>
    </ThemesAndDensitiesGrid>
  ),
}

/** Each variant disabled: a disabled button says why next to it. */
export const Disabled: Story = {
  render: () => (
    <ThemesAndDensitiesGrid>
      <VariantRow disabled />
    </ThemesAndDensitiesGrid>
  ),
}

/** An icon beside the label, and an icon button named by its `aria-label`. */
export const WithIcon: Story = {
  render: () => (
    <ThemesAndDensitiesGrid>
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
      </div>
    </ThemesAndDensitiesGrid>
  ),
}

/** `asChild`: a link that goes somewhere, with the look of a button. */
export const AsLink: Story = {
  render: () => (
    <ThemesAndDensitiesGrid>
      <div>
        <Button asChild variant="outline">
          <a href="#home">Back to the home page</a>
        </Button>
      </div>
    </ThemesAndDensitiesGrid>
  ),
}

/** On a surface (a card, a dialog): the halo of the focus ring is the page colour. */
export const OnSurface: Story = {
  render: () => (
    <ThemesAndDensitiesGrid>
      <div className="rounded-card border bg-surface p-4">
        <VariantRow />
      </div>
    </ThemesAndDensitiesGrid>
  ),
}

/** Every variant, enabled and disabled, in each theme and density. */
export const ThemesAndDensities: Story = {
  render: () => (
    <ThemesAndDensitiesGrid>
      <VariantRow />
      <VariantRow disabled />
    </ThemesAndDensitiesGrid>
  ),
}

/** At a phone width: the buttons of a field screen, stacked. */
export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: () => (
    <ThemesAndDensitiesGrid>
      <div className="flex flex-col gap-2">
        <Button>Close the hold</Button>
        <Button variant="outline">Cancel</Button>
        <Button variant="destructive">Delete the weighing</Button>
      </div>
    </ThemesAndDensitiesGrid>
  ),
}
