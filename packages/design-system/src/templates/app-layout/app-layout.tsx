import { ChevronsUpDownIcon } from 'lucide-react'
import { Slot } from 'radix-ui'
import { Children, useId } from 'react'
import type { ComponentProps, HTMLAttributes, MouseEvent, ReactNode, Ref } from 'react'

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@portflow/design-system/atoms/breadcrumb'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@portflow/design-system/atoms/dropdown-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@portflow/design-system/atoms/sidebar'
import { useSidebar } from '@portflow/design-system/atoms/sidebar-context'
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

/**
 * The top of the navigation: the logo, alone (`AppLayoutNavLogo`: the full logo open, the
 * mark collapsed, above the icons of the links). With no logo, `AppLayoutNavTitle` names the
 * product or the area; it is not drawn unless the screen puts it there.
 */
export function AppLayoutNavHeader({ className, ...props }: ComponentProps<'div'>) {
  return <SidebarHeader className={cn('flex-row items-center gap-2', className)} {...props} />
}

/**
 * The Portflow logo, one image named "Portflow" (a `span` with the role `img`, its picture
 * a CSS background that follows the theme, so the name is written once and read once). Not
 * a heading. Expanded, and in the sheet of a phone, it is the full logo (mark, name and
 * tagline, the one of the access screens) 48px high, alone in the header;
 * collapsed to icons, the same element becomes the square mark at the height of a control,
 * in line with the icons of the links. It takes no content. Put no title beside it: it
 * would repeat the name the logo gives.
 */
export function AppLayoutNavLogo({
  className,
  ...props
}: Omit<ComponentProps<'span'>, 'children' | 'role' | 'aria-label'>) {
  return (
    // An `img` takes one file in `src`, not one per theme: the picture is a token, so the
    // name is written once here and the theme stays in the stylesheet.
    <span
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="img"
      aria-label="Portflow"
      className={cn(
        'mt-2 ml-2 block aspect-[544/160] h-12 max-w-full min-w-0 bg-(image:--access-logo-image) bg-contain bg-center bg-no-repeat',
        'group-data-[collapsible=icon]:m-0 group-data-[collapsible=icon]:aspect-autogroup-data-[collapsible=icon]:h-control group-data-[collapsible=icon]:size-control group-data-[collapsible=icon]:shrink-0 group-data-[collapsible=icon]:bg-(image:--app-logo-image)',
        className,
      )}
      {...props}
    />
  )
}

/**
 * The name of the product or of the area, in `AppLayoutNavHeader`, for a navigation with no
 * logo (it would repeat the name the logo gives); it lines up with the icons of the links. Collapsed, it is hidden but still read.
 */
export function AppLayoutNavTitle({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      className={cn(
        'min-w-0 flex-1 truncate text-section-title first:px-2 group-data-[collapsible=icon]:sr-only',
        className,
      )}
      {...props}
    />
  )
}

/**
 * The list of links of a navigation with no sections; it scrolls when it is taller than
 * the window. A navigation in sections takes `AppLayoutNavContent` and its
 * `AppLayoutNavGroup`s instead.
 */
export function AppLayoutNavList({ className, ...props }: ComponentProps<'ul'>) {
  return (
    <SidebarContent>
      <SidebarGroup>
        <SidebarMenu className={className} {...props} />
      </SidebarGroup>
    </SidebarContent>
  )
}

/**
 * The sections of the navigation, `AppLayoutNavGroup`s; it scrolls when it is taller than
 * the window.
 */
export function AppLayoutNavContent(props: ComponentProps<'div'>) {
  return <SidebarContent {...props} />
}

type AppLayoutNavGroupProps = ComponentProps<'ul'> & {
  /** The title of the section, which names its list. */
  label: string
}

/**
 * A section of the navigation: its title, then its links (`AppLayoutNavItem`), a list that
 * the title names. Collapsed, the titles hide and a line sets the sections apart, in the
 * colour of the text in forced colours, which paint a fill as the page.
 */
export function AppLayoutNavGroup({ label, className, ...props }: AppLayoutNavGroupProps) {
  const labelId = useId()

  return (
    <SidebarGroup className="relative group-data-[collapsible=icon]:not-first:before:absolute group-data-[collapsible=icon]:not-first:before:inset-x-2 group-data-[collapsible=icon]:not-first:before:top-0 group-data-[collapsible=icon]:not-first:before:h-px group-data-[collapsible=icon]:not-first:before:bg-sidebar-border forced-colors:group-data-[collapsible=icon]:not-first:before:bg-[CanvasText]">
      <SidebarGroupLabel id={labelId}>{label}</SidebarGroupLabel>
      <SidebarMenu aria-labelledby={labelId} className={className} {...props} />
    </SidebarGroup>
  )
}

/** The foot of the navigation, under its sections: the user signed in. */
export function AppLayoutNavFooter(props: ComponentProps<'div'>) {
  return <SidebarFooter {...props} />
}

/** What a button and a text both take: the user is the one or the other. */
type AppLayoutNavUserProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
  /** The button, or the text. Read as an `HTMLElement`, which both are. */
  ref?: Ref<HTMLElement>
  /** The name of the user signed in. */
  name: string
  /** A second line: the role of the user, or their email address. */
  detail?: string
  /**
   * The items of their menu, `AppLayoutNavUserItem`s: Log out, for one. With none (left
   * out, or each one `null` or `false`), the user is text, not a button.
   */
  children?: ReactNode
}

/** The initials of a name: the first letter of its first two words. */
function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

type NavUserInitialsProps = Readonly<{ name: string }>

/** The circle with the initials of the user, drawn, not read: their name is beside it. */
function NavUserInitials({ name }: NavUserInitialsProps) {
  return (
    <span
      aria-hidden
      className="flex size-control shrink-0 items-center justify-center rounded-pill bg-secondary text-label text-secondary-foreground"
    >
      {initialsOf(name)}
    </span>
  )
}

type NavUserTextProps = Readonly<{ name: string; detail?: string; className?: string }>

/** The name of the user, and the second line under it. */
function NavUserText({ name, detail, className }: NavUserTextProps) {
  return (
    <span className={cn('flex min-w-0 flex-1 flex-col', className)}>
      <span className="truncate text-label">{name}</span>
      {detail === undefined ? null : (
        // Muted at rest; the text of the fill when the button is hovered or open, since
        // muted text falls below 4.5:1 on secondary in dark.
        <span className="truncate text-caption text-text-muted group-hover/user:text-secondary-foreground group-data-[state=open]/user:text-secondary-foreground">
          {detail}
        </span>
      )}
    </span>
  )
}

/**
 * The logged-in user, in `AppLayoutNavFooter`: their initials in a circle, then their name
 * and a second line. With menu items, a button that opens their menu, beside the column on
 * a computer, above the button on a phone. With none, text at the same place: no chevron,
 * no hover, no focus. Collapsed, only the circle shows; the name and the second line are
 * still read.
 */
export function AppLayoutNavUser({
  name,
  detail,
  children,
  className,
  ref,
  ...props
}: AppLayoutNavUserProps) {
  const { isMobile } = useSidebar()
  // `toArray` leaves out `null`, `undefined` and booleans: the items a screen does not show.
  const hasMenu = Children.toArray(children).length > 0

  if (!hasMenu) {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          {/* The box of the large `SidebarMenuButton`; `pr-8` keeps the room of its chevron,
              so that a long name is cut at the same place with and without a menu. */}
          <div
            ref={ref as Ref<HTMLDivElement>}
            className={cn(
              'flex h-12 w-full items-center gap-2 overflow-hidden p-2 pr-8 transition-[width,height,padding] group-data-[collapsible=icon]:size-control group-data-[collapsible=icon]:p-0 motion-reduce:transition-none',
              className,
            )}
            {...props}
          >
            <NavUserInitials name={name} />
            <NavUserText
              name={name}
              detail={detail}
              className="group-data-[collapsible=icon]:sr-only"
            />
          </div>
        </SidebarMenuItem>
      </SidebarMenu>
    )
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              ref={ref as Ref<HTMLButtonElement>}
              size="lg"
              className={cn('group/user data-[state=open]:bg-sidebar-accent', className)}
              {...props}
            >
              <NavUserInitials name={name} />
              <NavUserText name={name} detail={detail} />
              <ChevronsUpDownIcon aria-hidden className="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side={isMobile ? 'top' : 'right'}
            align="end"
            className="min-w-(--radix-dropdown-menu-trigger-width)"
          >
            {children}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

/** An item of the menu of the user: an icon, then its name. */
export function AppLayoutNavUserItem(props: ComponentProps<typeof DropdownMenuItem>) {
  return <DropdownMenuItem {...props} />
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
 * computer. Put it in `AppLayoutHeader`, before the breadcrumb; `label` is its accessible name.
 */
export function AppLayoutTrigger(props: ComponentProps<typeof SidebarTrigger>) {
  return <SidebarTrigger {...props} />
}

/**
 * The top of the content: `AppLayoutTrigger`, then the breadcrumb (`AppLayoutBreadcrumb`),
 * on one line. It takes back part of the padding of the content, so that the trigger sits
 * 8px from the top and from the column, on the line of the logo (`p-2` in the header of
 * the navigation): `-m*-2` below `lg`, `-m*-4` from it, as the content is `p-4 lg:p-6`.
 */
export function AppLayoutHeader({ className, ...props }: ComponentProps<'header'>) {
  return (
    <header
      className={cn('-mt-2 -ml-2 flex min-w-0 items-center gap-1 lg:-mt-4 lg:-ml-4', className)}
      {...props}
    />
  )
}

/**
 * The path to the page shown, its title: `AppLayoutBreadcrumbLink`s to the pages above,
 * then `AppLayoutBreadcrumbPage`. A navigation named "Breadcrumb".
 */
export function AppLayoutBreadcrumb({ children, ...props }: ComponentProps<'nav'>) {
  return (
    <Breadcrumb className="min-w-0" {...props}>
      <BreadcrumbList>{children}</BreadcrumbList>
    </Breadcrumb>
  )
}

type AppLayoutBreadcrumbLinkProps = ComponentProps<'a'> & {
  /** Renders the child, the link of the router, in place of an `a`. */
  asChild?: boolean
}

/** A page above the page shown, followed by its separator. */
export function AppLayoutBreadcrumbLink(props: AppLayoutBreadcrumbLinkProps) {
  return (
    <>
      <BreadcrumbItem>
        <BreadcrumbLink {...props} />
      </BreadcrumbItem>
      <BreadcrumbSeparator />
    </>
  )
}

/** The page shown, the last of the path: the `h1` of the page, `aria-current="page"`. */
export function AppLayoutBreadcrumbPage({ className, children, ...props }: ComponentProps<'h1'>) {
  return (
    <BreadcrumbItem>
      <BreadcrumbPage asChild>
        <h1 className={cn('text-label', className)} {...props}>
          {children}
        </h1>
      </BreadcrumbPage>
    </BreadcrumbItem>
  )
}

/** The content of the page: the `main`. */
export function AppLayoutContent({ className, ...props }: ComponentProps<'main'>) {
  return <SidebarInset className={cn('min-w-0 gap-4 p-4 lg:p-6', className)} {...props} />
}
