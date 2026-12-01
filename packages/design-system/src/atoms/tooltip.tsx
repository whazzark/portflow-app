import { Tooltip as TooltipPrimitive } from 'radix-ui'
import * as React from 'react'

import { cn } from '@portflow/design-system/lib/utils'

/**
 * Once, near the root. On hover a tooltip waits 300ms, so that a pointer crossing a
 * toolbar does not flash every hint; then the next one opens at once (Radix's skip delay).
 * On keyboard focus it shows at once.
 */
function TooltipProvider({
  delayDuration = 300,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delayDuration={delayDuration}
      {...props}
    />
  )
}

function Tooltip({ ...props }: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger({ ...props }: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

type TooltipContentProps = React.ComponentProps<typeof TooltipPrimitive.Content> & {
  container?: React.ComponentProps<typeof TooltipPrimitive.Portal>['container']
}

/**
 * The hint, in a portal over the page. `container` is the element the portal renders
 * into: the body by default, which takes the theme of the document. The tip of its arrow
 * stays 4px off the trigger, as the list of a select does; pushed aside by the edge of
 * the window, it keeps 8px from it.
 */
function TooltipContent({
  className,
  sideOffset = 4,
  collisionPadding = 8,
  children,
  container,
  ...props
}: TooltipContentProps) {
  return (
    <TooltipPrimitive.Portal container={container}>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          // Inverted: the text of the theme as the fill, its page as the text. A transparent
          // border, which forced colours paint where they drop the fill, keeps its edge seen.
          // It wraps within 320px, or within the room the window leaves when zoomed in.
          // The shadow of what floats in the light theme; none in the dark theme, where the
          // near-white fill stands out from the page by itself.
          'z-50 w-fit max-w-[min(var(--container-xs),var(--radix-tooltip-content-available-width))] origin-(--radix-tooltip-content-transform-origin) animate-in rounded-overlay border border-transparent bg-text px-3 py-1.5 text-caption text-pretty wrap-break-word text-background shadow-overlay dark:shadow-none fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
          // Reduced motion: it still fades, but neither zooms nor slides from its trigger.
          'motion-reduce:zoom-in-100 motion-reduce:data-[state=closed]:zoom-out-100 motion-reduce:data-[side=bottom]:slide-in-from-top-0 motion-reduce:data-[side=left]:slide-in-from-right-0 motion-reduce:data-[side=right]:slide-in-from-left-0 motion-reduce:data-[side=top]:slide-in-from-bottom-0',
          className,
        )}
        {...props}
      >
        {children}
        {/* The triangle Radix draws at the edge of the content (10 by 5px), in its fill;
            forced colours paint it as the border. */}
        <TooltipPrimitive.Arrow className="fill-text forced-colors:fill-[CanvasText]" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
