import { ChevronRightIcon, MoreHorizontalIcon } from 'lucide-react'
import { Slot } from 'radix-ui'
import * as React from 'react'

import { cn } from '@portflow/design-system/lib/utils'

/*
 * The path to the page shown: the shadcn/ui breadcrumb, on the tokens. The pages above
 * are links in muted text; the page itself, in text, is not a link and says
 * `aria-current="page"`. Its list wraps on a narrow screen.
 */

/** A navigation, named "Breadcrumb" unless an `aria-label` names it otherwise. */
function Breadcrumb({ 'aria-label': label = 'Breadcrumb', ...props }: React.ComponentProps<'nav'>) {
  return <nav aria-label={label} data-slot="breadcrumb" {...props} />
}

function BreadcrumbList({ className, ...props }: React.ComponentProps<'ol'>) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        'flex min-w-0 flex-wrap items-center gap-1.5 text-body break-words text-text-muted sm:gap-2.5',
        className,
      )}
      {...props}
    />
  )
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<'li'>) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn('inline-flex min-w-0 items-center gap-1.5', className)}
      {...props}
    />
  )
}

/** A page above the page shown. `asChild` renders the link of the router. */
function BreadcrumbLink({
  asChild,
  className,
  ...props
}: React.ComponentProps<'a'> & {
  asChild?: boolean
}) {
  const Comp = asChild ? Slot.Root : 'a'

  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn(
        // On keyboard focus, the ring of every control, and `outline-hidden`: a transparent
        // outline, which forced colours paint where they drop the ring.
        'rounded-item transition-colors outline-none hover:text-text focus-visible:ring-focus focus-visible:ring-ring focus-visible:outline-hidden',
        className,
      )}
      {...props}
    />
  )
}

/**
 * The page shown, the last of the path. Not a link: no role, only `aria-current="page"`.
 * `asChild` renders its child (the heading of the page, say) with these attributes.
 */
function BreadcrumbPage({
  asChild,
  className,
  ...props
}: React.ComponentProps<'span'> & {
  asChild?: boolean
}) {
  const Comp = asChild ? Slot.Root : 'span'

  return (
    <Comp
      data-slot="breadcrumb-page"
      aria-current="page"
      className={cn('min-w-0 truncate text-text', className)}
      {...props}
    />
  )
}

function BreadcrumbSeparator({ children, className, ...props }: React.ComponentProps<'li'>) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn('[&>svg]:size-3.5', className)}
      {...props}
    >
      {children ?? <ChevronRightIcon />}
    </li>
  )
}

/** Pages left out of a long path. `label` is read in their place. */
function BreadcrumbEllipsis({
  className,
  label = 'More',
  ...props
}: React.ComponentProps<'span'> & { label?: string }) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      className={cn('flex size-control items-center justify-center', className)}
      {...props}
    >
      <MoreHorizontalIcon aria-hidden className="size-4" />
      <span className="sr-only">{label}</span>
    </span>
  )
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
}
