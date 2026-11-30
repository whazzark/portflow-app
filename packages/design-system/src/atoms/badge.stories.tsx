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
export const Variants: Story = {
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
