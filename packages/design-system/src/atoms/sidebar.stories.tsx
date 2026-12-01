import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  ChartColumnIcon,
  PackageOpenIcon,
  ScaleIcon,
  SettingsIcon,
  ShipIcon,
  TruckIcon,
} from 'lucide-react'

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
} from '@portflow/design-system/atoms/sidebar'
import { ThemeMatrix } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Sidebar',
  component: Sidebar,
  // The story shows every state itself: no control would change it.
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof Sidebar>

export default meta
type Story = StoryObj<typeof meta>

const SECTIONS = [
  { name: 'Vessels', icon: ShipIcon },
  { name: 'Discharges', icon: PackageOpenIcon },
  { name: 'Weighings', icon: ScaleIcon },
  { name: 'Trucks', icon: TruckIcon },
  { name: 'Reports', icon: ChartColumnIcon },
] as const

type SampleSidebarProps = Readonly<{ label: string; defaultOpen: boolean }>

/**
 * A sidebar and its page, drawn inside the panel of its theme. The page is a containing
 * block (`transform-gpu`) of a fixed height: the column, fixed to the window in an app,
 * takes its height here.
 */
function SampleSidebar({ label, defaultOpen }: SampleSidebarProps) {
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-caption text-text-muted">{label}</figcaption>
      <div className="h-40 transform-gpu md:h-120 overflow-hidden rounded-card border bg-background">
        <SidebarProvider defaultOpen={defaultOpen} className="h-full min-h-0">
          <Sidebar collapsible="icon" mobileTitle={label} className="h-full">
            <SidebarHeader>
              <p className="truncate px-2 text-section-title group-data-[collapsible=icon]:sr-only">
                Portflow
              </p>
            </SidebarHeader>
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>Sections</SidebarGroupLabel>
                <SidebarMenu>
                  {SECTIONS.map(({ name, icon: Icon }, index) => (
                    <SidebarMenuItem key={name}>
                      <SidebarMenuButton asChild isActive={index === 0} tooltip={name}>
                        <a
                          href={`#${name.toLowerCase()}`}
                          aria-current={index === 0 ? 'page' : undefined}
                        >
                          <Icon aria-hidden />
                          <span>{name}</span>
                        </a>
                      </SidebarMenuButton>
                      {name === 'Trucks' && <SidebarMenuBadge>3</SidebarMenuBadge>}
                      {name === 'Reports' && (
                        <SidebarMenuSub>
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton href="#daily">Daily</SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton href="#monthly">Monthly</SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        </SidebarMenuSub>
                      )}
                    </SidebarMenuItem>
                  ))}
                  <SidebarMenuItem>
                    <SidebarMenuSkeleton showIcon width="60%" />
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroup>
            </SidebarContent>
            <SidebarSeparator />
            <SidebarFooter>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild tooltip="Settings">
                    <a href="#settings">
                      <SettingsIcon aria-hidden />
                      <span>Settings</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarFooter>
          </Sidebar>
          <SidebarInset className="gap-2 p-3">
            <SidebarTrigger />
            <p className="text-body text-text-muted">The page of the current link.</p>
          </SidebarInset>
        </SidebarProvider>
      </div>
    </figure>
  )
}

/**
 * The sidebar expanded and collapsed to its icons, in each theme: its title, a group label,
 * the current link (`isActive`, `aria-current="page"`), other links, a badge, a sub-menu, a
 * link loading, a separator and a footer link. Hover a link for its fill; Tab to it for its
 * focus ring; collapsed, a link shows its name in a tooltip, in the theme of the toolbar.
 * The trigger, or Ctrl+B (Cmd+B), toggles every sidebar of the page.
 *
 * At a phone width (below `md`) a sidebar is a sheet, closed: each panel shows its page
 * and trigger only, which opens the sheet over the whole window.
 */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <SampleSidebar label="Expanded" defaultOpen />
      <SampleSidebar label="Collapsed to its icons" defaultOpen={false} />
    </ThemeMatrix>
  ),
}
