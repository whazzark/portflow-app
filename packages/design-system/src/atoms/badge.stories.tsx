import type { Meta, StoryObj } from '@storybook/react-vite'

import { Badge } from '@portflow/design-system/atoms/badge'
import {
  DENSITIES,
  type Density,
  type Theme,
  THEMES,
} from '@portflow/design-system/styles/constants'

const meta = {
  title: 'Atoms/Badge',
  component: Badge,
  args: { children: 'Open' },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

function AllVariants() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge>Open</Badge>
      <Badge variant="secondary">Planned</Badge>
      <Badge variant="success">Available</Badge>
      <Badge variant="warning">Suspended</Badge>
      <Badge variant="info">In progress</Badge>
      <Badge variant="destructive">Refused</Badge>
      <Badge variant="outline">Closed</Badge>
    </div>
  )
}

/** Every variant, in the theme and the density of the toolbar. */
export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-2">
      <Badge {...args}>Open</Badge>
      <Badge {...args} variant="secondary">
        Planned
      </Badge>
      <Badge {...args} variant="success">
        Available
      </Badge>
      <Badge {...args} variant="warning">
        Suspended
      </Badge>
      <Badge {...args} variant="info">
        In progress
      </Badge>
      <Badge {...args} variant="destructive">
        Refused
      </Badge>
      <Badge {...args} variant="outline">
        Closed
      </Badge>
    </div>
  ),
}

/** A badge that leads somewhere: the status of a truck that opens it. */
export const Linked: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge asChild variant="success">
        <a href="#truck-1">Available</a>
      </Badge>
      <Badge asChild variant="warning">
        <a href="#truck-2">Suspended</a>
      </Badge>
      <Badge asChild variant="info">
        <a href="#truck-3">In progress</a>
      </Badge>
    </div>
  ),
}

type PanelProps = Readonly<{ theme: Theme; density: Density }>

function Panel({ theme, density }: PanelProps) {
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
      <AllVariants />
      <div className="flex flex-col gap-2 rounded-card border bg-surface p-3">
        <p className="flex flex-wrap items-center gap-2 text-body">
          Truck AB-123-CD <Badge variant="warning">Suspended</Badge>
        </p>
        <p className="flex flex-wrap items-center gap-2 text-body">
          Truck EF-456-GH <Badge variant="success">Available</Badge>
        </p>
      </div>
    </section>
  )
}

/** Every variant in each theme and density, on the page and next to a datum on a surface. */
export const InEachTheme: Story = {
  render: () => (
    <div className="grid gap-4 lg:grid-cols-2">
      {THEMES.flatMap((theme) =>
        DENSITIES.map((density) => (
          <Panel key={`${theme}-${density}`} theme={theme} density={density} />
        )),
      )}
    </div>
  ),
}

/** The same, at the width of a phone (390px). */
export const InEachThemeOnAPhone: Story = {
  ...InEachTheme,
  globals: { viewport: { value: 'phone', isRotated: false } },
}
