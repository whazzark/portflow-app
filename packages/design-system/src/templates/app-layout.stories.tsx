import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  ChartColumnIcon,
  PackageOpenIcon,
  ScaleIcon,
  SettingsIcon,
  ShipIcon,
  TruckIcon,
} from 'lucide-react'

import { Badge } from '@portflow/design-system/atoms/badge'
import { Input } from '@portflow/design-system/atoms/input'
import { Label } from '@portflow/design-system/atoms/label'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@portflow/design-system/atoms/table'
import { ThemeMatrix } from '@portflow/design-system/storybook/theme-matrix'
import {
  AppLayout,
  AppLayoutContent,
  AppLayoutNav,
  AppLayoutNavItem,
  AppLayoutNavLink,
  AppLayoutNavList,
  AppLayoutNavTitle,
  AppLayoutTrigger,
} from '@portflow/design-system/templates/app-layout'

const meta = {
  title: 'Templates/App layout',
  component: AppLayout,
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta<typeof AppLayout>

export default meta
type Story = StoryObj<typeof meta>

// The icon of each section: a proposal, for the human to settle.
const SECTIONS = [
  { name: 'Vessels', icon: ShipIcon },
  { name: 'Discharges', icon: PackageOpenIcon },
  { name: 'Weighings', icon: ScaleIcon },
  { name: 'Trucks', icon: TruckIcon },
  { name: 'Reports', icon: ChartColumnIcon },
  { name: 'Settings', icon: SettingsIcon },
] as const

// Invented vessels.
const VESSELS = [
  { name: 'Northern Gull', berth: 'North quay', status: 'Discharging' },
  { name: 'Grey Heron', berth: 'South quay', status: 'Announced' },
]

type NavigationProps = Readonly<{ label: string }>

/** The navigation, the first section current. */
function Navigation({ label }: NavigationProps) {
  return (
    <AppLayoutNav aria-label={label}>
      <AppLayoutNavTitle>Portflow</AppLayoutNavTitle>
      <AppLayoutNavList>
        {SECTIONS.map(({ name, icon: Icon }, index) => (
          <AppLayoutNavItem key={name}>
            <AppLayoutNavLink href={`#${name.toLowerCase()}`} current={index === 0} tooltip={name}>
              <Icon aria-hidden />
              <span>{name}</span>
            </AppLayoutNavLink>
          </AppLayoutNavItem>
        ))}
      </AppLayoutNavList>
    </AppLayoutNav>
  )
}

type SampleProps = Readonly<{ label: string; defaultOpen: boolean }>

/**
 * The layout drawn inside the panel of its theme. Its page is a containing block
 * (`transform-gpu`) of a fixed height: the column, fixed to the window in the app, takes
 * the edge of the page here.
 */
function Sample({ label, defaultOpen }: SampleProps) {
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-caption text-text-muted">{label}</figcaption>
      <div className="h-40 transform-gpu overflow-hidden rounded-card border bg-background md:h-96">
        <AppLayout defaultOpen={defaultOpen} className="h-full min-h-0">
          <Navigation label={`Sections, ${label.toLowerCase()}`} />
          <AppLayoutContent>
            <AppLayoutTrigger />
            <p className="text-section-title">Vessels</p>
            <p className="text-body text-text-muted">The page of the current link.</p>
          </AppLayoutContent>
        </AppLayout>
      </div>
    </figure>
  )
}

/**
 * The navigation expanded and collapsed to its icons, in each theme, its first link
 * current (filled, `aria-current="page"`). Hover a link for its fill; Tab to it for its
 * focus ring; collapsed, a link shows its name in a tooltip, in the theme of the toolbar.
 * The trigger, or Ctrl+B (Cmd+B), toggles every navigation of the page.
 *
 * The switch to a sheet follows the width of the window, not of a panel: at a phone width
 * (below `md`) each panel shows its content and trigger only. `On the page` shows it.
 */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <Sample label="Expanded" defaultOpen />
      <Sample label="Collapsed" defaultOpen={false} />
    </ThemeMatrix>
  ),
}

/**
 * The layout on the whole window, in the theme of the toolbar: what the panels of
 * `Variants` cannot show, since the breakpoint follows the window. From `md` (768px) the
 * navigation is a column on the left that the trigger or Ctrl+B (Cmd+B) collapses to its
 * icons and opens again; it stays in view when the page scrolls. Below `md` it is a sheet
 * that the trigger opens, that Escape, the overlay or a link closes, and that gives the
 * focus back to the trigger.
 */
export const OnThePage: Story = {
  render: () => (
    <AppLayout>
      <Navigation label="Sections" />
      <AppLayoutContent>
        <AppLayoutTrigger />
        <h1 className="text-page-title">Vessels</h1>
        <div className="flex max-w-sm flex-col gap-2">
          <Label htmlFor="search">Search</Label>
          <Input id="search" placeholder="Name of the vessel" />
        </div>
        <Table>
          <TableCaption>Vessels of the week</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Vessel</TableHead>
              <TableHead>Berth</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {VESSELS.map((vessel) => (
              <TableRow key={vessel.name}>
                <TableCell>{vessel.name}</TableCell>
                <TableCell>{vessel.berth}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{vessel.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </AppLayoutContent>
    </AppLayout>
  ),
}
