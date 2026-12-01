import { Command as CommandPrimitive } from 'cmdk'
import { SearchIcon } from 'lucide-react'
import * as React from 'react'

import { cn } from '@portflow/design-system/lib/utils'

// The shadcn/ui command, on cmdk, without its `CommandDialog`: no screen opens a command
// palette, and the combobox of a form puts the command in a popover.

/**
 * A list to search and choose from. Its `label` names the search for assistive
 * technologies, hidden.
 */
function Command({ className, ...props }: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(
        'flex h-full w-full flex-col overflow-hidden rounded-overlay bg-popover text-popover-foreground',
        className,
      )}
      {...props}
    />
  )
}

/**
 * The search, a combobox that points to the highlighted option. It takes the height and
 * the type of a control, above a hairline, and fills its row: it keeps the focus while
 * the list is open, so its ring is drawn inside it, where the popover does not cut it off.
 * Forced colours paint its outline, inside too.
 */
function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div
      data-slot="command-input-wrapper"
      className="relative flex items-center border-b border-border"
    >
      <SearchIcon
        aria-hidden
        className="pointer-events-none absolute left-3 size-4 shrink-0 text-muted-foreground"
      />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          'flex h-control w-full min-w-0 rounded-t-overlay bg-transparent py-2 pr-control-x pl-9 text-control outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50',
          'focus-visible:ring-focus focus-visible:ring-ring focus-visible:ring-inset focus-visible:outline-hidden forced-colors:focus-visible:-outline-offset-2',
          className,
        )}
        {...props}
      />
    </div>
  )
}

/** The options, a listbox: name it (`aria-label` or `aria-labelledby`). It scrolls past 288px. */
function CommandList({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn('max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto', className)}
      {...props}
    />
  )
}

/** What the list says when the search leaves no option. */
function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn('px-2 py-6 text-center text-body text-text-muted', className)}
      {...props}
    />
  )
}

/** A group of options, named by its `heading`, in the caption type as the group of a select. */
function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        'overflow-hidden p-1 text-text [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-caption [&_[cmdk-group-heading]]:text-text-muted',
        className,
      )}
      {...props}
    />
  )
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn('-mx-1 h-px bg-border forced-colors:bg-[CanvasText]', className)}
      {...props}
    />
  )
}

/**
 * One option, the height of a control, as the item of a select: highlighted (by the arrow
 * keys or the pointer), it takes the primary fill. The focus stays in the search, so the
 * highlighted option also takes `outline-hidden`: a transparent outline, which forced
 * colours paint where they drop the fill.
 */
function CommandItem({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "relative flex min-h-control w-full cursor-default items-center gap-2 rounded-item px-2 py-1.5 text-control outline-none select-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground data-[selected=true]:outline-hidden [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground data-[selected=true]:[&_svg:not([class*='text-'])]:text-primary-foreground data-[selected=true]:*:data-[slot=command-shortcut]:text-primary-foreground",
        className,
      )}
      {...props}
    />
  )
}

function CommandShortcut({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn('ml-auto text-caption tracking-widest text-text-muted', className)}
      {...props}
    />
  )
}

export {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}
