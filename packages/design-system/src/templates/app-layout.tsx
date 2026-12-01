import { Slot } from 'radix-ui'
import type { ComponentProps, MouseEvent } from 'react'

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@portflow/design-system/atoms/sidebar'
import { cn } from '@portflow/design-system/lib/utils'

/*
 * The layout of the app once the user is signed in: a navigation and the content, built
 * on the sidebar. From `md` the navigation is a column on the left that collapses to its
 * icons, with the name of each link in a tooltip; below `md` it is a sheet that
 * `AppLayoutTrigger` opens. Ctrl+B or Cmd+B toggles it. The page itself never scrolls
 * sideways.
 */

/** The whole page. `defaultOpen`, `open` and `onOpenChange` set whether the column is open. */
export function AppLayout({ className, ...props }: ComponentProps<typeof SidebarProvider>) {
  return <SidebarProvider className={cn('font-sans text-text', className)} {...props} />
}

/**
 * The navigation; name it with `aria-label`, which also names the sheet on a phone. It
 * holds the title and the list of links.
 */
export function AppLayoutNav({ className, 'aria-label': label, ...props }: ComponentProps<'nav'>) {
  return (
    <Sidebar collapsible="icon" mobileTitle={label}>
      <nav
        aria-label={label}
        className={cn('flex min-h-0 flex-1 flex-col', className)}
        {...props}
      />
    </Sidebar>
  )
}

/** The name of the product or of the area, at the top of the navigation; hidden collapsed. */
export function AppLayoutNavTitle({ className, ...props }: ComponentProps<'p'>) {
  return (
    <SidebarHeader>
      <p
        className={cn(
          'truncate px-2 text-section-title group-data-[collapsible=icon]:sr-only',
          className,
        )}
        {...props}
      />
    </SidebarHeader>
  )
}

/** The list of links; it scrolls when it is taller than the window. */
export function AppLayoutNavList({ className, ...props }: ComponentProps<'ul'>) {
  return (
    <SidebarContent>
      <SidebarGroup>
        <SidebarMenu className={className} {...props} />
      </SidebarGroup>
    </SidebarContent>
  )
}

export function AppLayoutNavItem({ className, ...props }: ComponentProps<'li'>) {
  return <SidebarMenuItem className={className} {...props} />
}

type AppLayoutNavLinkProps = ComponentProps<'a'> & {
  /** The link of the page shown: filled, and `aria-current="page"`. */
  current?: boolean
  /** The name shown in a tooltip when the column is collapsed to its icons. */
  tooltip: string
  /** Renders the child, the link of the router, in place of an `a`. */
  asChild?: boolean
}

/**
 * A link of the navigation: an icon, then its name in a `span`. On a phone it closes the
 * sheet, so that the page it opens is seen.
 */
export function AppLayoutNavLink({
  current = false,
  tooltip,
  asChild = false,
  onClick,
  ...props
}: AppLayoutNavLinkProps) {
  const { isMobile, setOpenMobile } = useSidebar()
  const Comp = asChild ? Slot.Root : 'a'

  return (
    <SidebarMenuButton asChild isActive={current} tooltip={tooltip}>
      <Comp
        aria-current={current ? 'page' : undefined}
        onClick={(event: MouseEvent<HTMLAnchorElement>) => {
          onClick?.(event)
          if (isMobile) {
            setOpenMobile(false)
          }
        }}
        {...props}
      />
    </SidebarMenuButton>
  )
}

/**
 * The button that opens and closes the navigation: the sheet on a phone, the column on a
 * computer. Put it at the top of the content; `label` is its accessible name.
 */
export function AppLayoutTrigger(props: ComponentProps<typeof SidebarTrigger>) {
  return <SidebarTrigger {...props} />
}

/** The content of the page: the `main`. */
export function AppLayoutContent({ className, ...props }: ComponentProps<'main'>) {
  return <SidebarInset className={cn('min-w-0 gap-4 p-4 lg:p-6', className)} {...props} />
}
