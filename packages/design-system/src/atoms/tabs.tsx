import { cva, type VariantProps } from 'class-variance-authority'
import { Tabs as TabsPrimitive } from 'radix-ui'
import * as React from 'react'

import { cn } from '@portflow/design-system/lib/utils'

function Tabs({
  className,
  orientation = 'horizontal',
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      orientation={orientation}
      className={cn('group/tabs flex gap-2 data-[orientation=horizontal]:flex-col', className)}
      {...props}
    />
  )
}

// A list longer than its container (a phone width) scrolls inside itself, never the page;
// `justify-center-safe` keeps its first tab reachable then. Its 3px padding holds the
// focus ring of a tab, so that a scrolling list does not cut it.
const tabsListVariants = cva(
  'group/tabs-list inline-flex w-fit max-w-full items-center justify-center-safe overflow-x-auto rounded-card p-0.75 text-text-muted group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col data-[variant=line]:rounded-none',
  {
    variants: {
      variant: {
        default: 'bg-surface-muted',
        line: 'gap-1 bg-transparent',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

function TabsList({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  )
}

function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-control flex-1 items-center justify-center gap-1.5 rounded-control border border-transparent px-2 py-1 text-label whitespace-nowrap text-text-muted transition-colors outline-none group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:flex-none group-data-[orientation=vertical]/tabs:justify-start hover:text-text disabled:pointer-events-none disabled:opacity-50 data-[state=active]:text-text [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        // On focus, a ring as on every control, and `outline-hidden`: a transparent outline,
        // which forced colours paint where they drop the ring.
        'focus-visible:border-ring focus-visible:ring-focus focus-visible:ring-ring focus-visible:outline-hidden',
        // In a default list, the active tab sits on the list as a control: a surface, raised,
        // edged with the border of a control, which reaches 3:1 against the list in both
        // themes.
        'group-data-[variant=default]/tabs-list:data-[state=active]:border-border-strong group-data-[variant=default]/tabs-list:data-[state=active]:bg-surface group-data-[variant=default]/tabs-list:data-[state=active]:shadow-raised',
        // In a line list, a 2px line in the colour of the text marks the active tab, on the
        // edge of the list (its 3px padding and the 1px border of the tab), inside it, at the
        // same distance in both orientations.
        'after:absolute after:bg-text after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:-bottom-1 group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-right-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-[state=active]:after:opacity-100',
        // Forced colours paint the fill, the border and the line of every tab alike: there, the
        // active tab of both lists shows the line and a border in Highlight. Not a fill: they
        // draw a Canvas backplate behind its text. The border is important: in a default list,
        // the border of the active tab, a group variant, would win.
        'forced-colors:after:bg-[Highlight] forced-colors:data-[state=active]:after:opacity-100 forced-colors:data-[state=active]:border-[Highlight]!',
        className,
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        'flex-1 rounded-control outline-none focus-visible:ring-focus focus-visible:ring-ring focus-visible:outline-hidden',
        className,
      )}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
