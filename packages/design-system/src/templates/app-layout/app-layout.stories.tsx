import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  ChartColumnIcon,
  LogOutIcon,
  PackageOpenIcon,
  ScaleIcon,
  SettingsIcon,
  ShipIcon,
  TruckIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'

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
  AppLayoutBreadcrumb,
  AppLayoutBreadcrumbLink,
  AppLayoutBreadcrumbPage,
  AppLayoutContent,
  AppLayoutHeader,
  AppLayoutNav,
  AppLayoutNavContent,
  AppLayoutNavFooter,
  AppLayoutNavGroup,
  AppLayoutNavHeader,
  AppLayoutNavItem,
  AppLayoutNavLink,
  AppLayoutNavLogo,
  AppLayoutNavUser,
  AppLayoutNavUserItem,
  AppLayoutTrigger,
} from '@portflow/design-system/templates/app-layout'

const meta = {
  title: 'Templates/App layout',
  component: AppLayout,
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta<typeof AppLayout>

export default meta
type Story = StoryObj<typeof meta>

// The sections of the navigation and the icon of each link: a proposal, for the human to
// settle.
const SECTIONS = [
  {
    label: 'Operations',
    links: [
      { name: 'Vessels', icon: ShipIcon },
      { name: 'Discharges', icon: PackageOpenIcon },
      { name: 'Weighings', icon: ScaleIcon },
      { name: 'Trucks', icon: TruckIcon },
    ],
  },
  { label: 'Reporting', links: [{ name: 'Reports', icon: ChartColumnIcon }] },
  { label: 'Administration', links: [{ name: 'Settings', icon: SettingsIcon }] },
] as const

// Invented vessels.
const VESSELS = [
  { name: 'Northern Gull', berth: 'North quay', status: 'Discharging' },
  { name: 'Grey Heron', berth: 'South quay', status: 'Announced' },
]

// An invented user, with their menu and without.
const USER = { name: 'Camille Martin', detail: 'Operations lead' }

const USER_WITH_MENU = (
  <AppLayoutNavUser {...USER}>
    <AppLayoutNavUserItem>
      <LogOutIcon aria-hidden />
      Log out
    </AppLayoutNavUserItem>
  </AppLayoutNavUser>
)

const USER_WITHOUT_MENU = <AppLayoutNavUser {...USER} />

type NavigationProps = Readonly<{ label: string; user: ReactNode }>

/**
 * The navigation, its first link current: the Portflow logo alone: the full logo, the mark when collapsed.
 */
function Navigation({ label, user }: NavigationProps) {
  return (
    <AppLayoutNav aria-label={label}>
      <AppLayoutNavHeader>
        <AppLayoutNavLogo />
      </AppLayoutNavHeader>
      <AppLayoutNavContent>
        {SECTIONS.map((section, sectionIndex) => (
          <AppLayoutNavGroup key={section.label} label={section.label}>
            {section.links.map(({ name, icon: Icon }, index) => (
              <AppLayoutNavItem key={name}>
                <AppLayoutNavLink
                  href={`#${name.toLowerCase()}`}
                  current={sectionIndex === 0 && index === 0}
                  tooltip={name}
                >
                  <Icon aria-hidden />
                  <span>{name}</span>
                </AppLayoutNavLink>
              </AppLayoutNavItem>
            ))}
          </AppLayoutNavGroup>
        ))}
      </AppLayoutNavContent>
      <AppLayoutNavFooter>{user}</AppLayoutNavFooter>
    </AppLayoutNav>
  )
}

type SampleProps = Readonly<{ label: string; defaultOpen: boolean; user: ReactNode }>

/**
 * The layout drawn inside the panel of its theme. Its page is a containing block
 * (`transform-gpu`) of a fixed height: the column, fixed to the window in the app, takes
 * the edge and the height of the page here, so that its foot shows.
 */
function Sample({ label, defaultOpen, user }: SampleProps) {
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-caption text-text-muted">{label}</figcaption>
      <div className="h-40 transform-gpu overflow-hidden rounded-card border bg-background md:h-128 [&_[data-slot=sidebar-container]]:h-full">
        <AppLayout defaultOpen={defaultOpen} className="h-full min-h-0">
          <Navigation label={`Sections, ${label.toLowerCase()}`} user={user} />
          <AppLayoutContent>
            <AppLayoutHeader>
              <AppLayoutTrigger />
              <AppLayoutBreadcrumb aria-label={`Breadcrumb, ${label.toLowerCase()}`}>
                <AppLayoutBreadcrumbLink href="#vessels">Vessels</AppLayoutBreadcrumbLink>
                <AppLayoutBreadcrumbPage>Northern Gull</AppLayoutBreadcrumbPage>
              </AppLayoutBreadcrumb>
            </AppLayoutHeader>
            <p className="text-body text-text-muted">A page under the current link.</p>
          </AppLayoutContent>
        </AppLayout>
      </div>
    </figure>
  )
}

/**
 * The navigation expanded and collapsed to its icons, in each theme: the Portflow mark and the name
 * of the product at its top, the user signed in at its foot (a button that opens their
 * menu, Log out, in the theme of the toolbar; with no menu, text at the same place, with no
 * chevron, hover or focus), the breadcrumb beside the trigger (a page
 * under the current link), the links in titled sections (a line between them when
 * collapsed), the first link current (filled, a bar of primary, `aria-current="page"`).
 * Hover a link for its fill; Tab to it for its focus ring; collapsed, a link shows its
 * name in a tooltip, in the theme of the toolbar.
 * The trigger, or Ctrl+B (Cmd+B), toggles every navigation of the page.
 *
 * The switch to a sheet follows the width of the window, not of a panel: at a phone width
 * (below `md`) each panel shows its content and trigger only. `On the page` shows it.
 */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <Sample label="Expanded" defaultOpen user={USER_WITH_MENU} />
      <Sample label="Collapsed" defaultOpen={false} user={USER_WITH_MENU} />
      <Sample label="Expanded, no user menu" defaultOpen user={USER_WITHOUT_MENU} />
      <Sample label="Collapsed, no user menu" defaultOpen={false} user={USER_WITHOUT_MENU} />
    </ThemeMatrix>
  ),
}

type PageProps = Readonly<{ user: ReactNode }>

/** A page of the app, on the whole window. */
function Page({ user }: PageProps) {
  return (
    <AppLayout>
      <Navigation label="Sections" user={user} />
      <AppLayoutContent>
        <AppLayoutHeader>
          <AppLayoutTrigger />
          <AppLayoutBreadcrumb>
            <AppLayoutBreadcrumbPage>Vessels</AppLayoutBreadcrumbPage>
          </AppLayoutBreadcrumb>
        </AppLayoutHeader>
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
  )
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
  render: () => <Page user={USER_WITH_MENU} />,
}

/**
 * The same page while the logged-in user has no menu: their circle, name and role are where
 * `On the page` shows them, as text. Switch between the two stories: nothing moves,
 * expanded, collapsed or in the sheet of a phone.
 */
export const WithoutUserMenu: Story = {
  render: () => <Page user={USER_WITHOUT_MENU} />,
}
