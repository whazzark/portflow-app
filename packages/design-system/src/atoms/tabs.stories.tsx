import type { Meta, StoryObj } from '@storybook/react-vite'
import { AnchorIcon, ScaleIcon, ShipIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@portflow/design-system/atoms/tabs'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Tabs',
  component: Tabs,
} satisfies Meta<typeof Tabs>

export default meta
type Story = StoryObj<typeof meta>

type HoldTabsProps = Readonly<{
  label: string
  orientation?: ComponentProps<typeof Tabs>['orientation']
  variant?: ComponentProps<typeof TabsList>['variant']
}>

/** Three views and a disabled one: active, inactive, with an icon, disabled. */
function HoldTabs({ label, orientation, variant }: HoldTabsProps) {
  return (
    <Tabs defaultValue="holds" orientation={orientation}>
      <TabsList variant={variant} aria-label={label}>
        <TabsTrigger value="holds">Holds</TabsTrigger>
        <TabsTrigger value="weighings">
          <ScaleIcon aria-hidden />
          Weighings
        </TabsTrigger>
        <TabsTrigger value="stops">Stops</TabsTrigger>
        <TabsTrigger value="berth" disabled>
          Berth
        </TabsTrigger>
      </TabsList>
      <TabsContent value="holds">Three holds.</TabsContent>
      <TabsContent value="weighings">Twelve weighings.</TabsContent>
      <TabsContent value="stops">No stop.</TabsContent>
      <TabsContent value="berth">No berth.</TabsContent>
    </Tabs>
  )
}

const MANY_VIEWS = [
  'Holds',
  'Weighings',
  'Stops',
  'Trucks',
  'Samples',
  'Documents',
  'History',
] as const

/** More views than a phone width holds: the list scrolls inside itself, never the page. */
function ManyTabs() {
  return (
    <Tabs defaultValue="Holds">
      <TabsList aria-label="Many views">
        <TabsTrigger value="Holds">
          <ShipIcon aria-hidden />
          Holds
        </TabsTrigger>
        {MANY_VIEWS.slice(1).map((view) => (
          <TabsTrigger key={view} value={view}>
            {view === 'Stops' ? <AnchorIcon aria-hidden /> : null}
            {view}
          </TabsTrigger>
        ))}
      </TabsList>
      {MANY_VIEWS.map((view) => (
        <TabsContent key={view} value={view}>
          {view} of the vessel.
        </TabsContent>
      ))}
    </Tabs>
  )
}

/** Both lists, both orientations, and a list longer than a phone width. */
function AllVariants() {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <HoldTabs label="Default" />
      <HoldTabs label="Line" variant="line" />
      <div className="flex flex-wrap gap-6">
        <HoldTabs label="Default, vertical" orientation="vertical" />
        <HoldTabs label="Line, vertical" orientation="vertical" variant="line" />
      </div>
      <ManyTabs />
    </div>
  )
}

/**
 * Both lists (`default`, `line`) in both orientations, in each theme, on the page and on a
 * surface. Each shows an active tab, inactive ones, one with an icon and a disabled one.
 * Hover an inactive tab to give it the colour of the text; Tab to the list, then the arrow
 * keys, to see the focus ring of a tab; Tab again for the ring of its panel. At a phone
 * width, the last list scrolls inside itself.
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
