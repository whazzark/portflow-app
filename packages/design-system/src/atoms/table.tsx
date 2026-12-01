import * as React from 'react'

import { cn } from '@portflow/design-system/lib/utils'

/** The id a caption takes when it is given none: the container of a table that scrolls names
 * its region after it. */
const TableCaptionIdContext = React.createContext<string | undefined>(undefined)

type TableOverflow = Readonly<{
  /** The table is wider than its container, which scrolls. */
  overflows: boolean
  /** Columns are hidden before the start of the container, or after its end. */
  hiddenStart: boolean
  hiddenEnd: boolean
  /** The id of the caption of the table, if it has one. */
  captionId: string | undefined
}>

const FITS: TableOverflow = {
  overflows: false,
  hiddenStart: false,
  hiddenEnd: false,
  captionId: undefined,
}

function measureOverflow(container: HTMLElement): TableOverflow {
  const hidden = container.scrollWidth - container.clientWidth
  if (hidden < 1) {
    return FITS
  }
  const scrolled = Math.abs(container.scrollLeft)

  return {
    overflows: true,
    hiddenStart: scrolled > 0.5,
    hiddenEnd: scrolled < hidden - 0.5,
    captionId: container.querySelector(':scope > table')?.querySelector(':scope > caption')?.id,
  }
}

function sameOverflow(first: TableOverflow, second: TableOverflow): boolean {
  return (
    first.overflows === second.overflows &&
    first.hiddenStart === second.hiddenStart &&
    first.hiddenEnd === second.hiddenEnd &&
    first.captionId === second.captionId
  )
}

/** Follows the width of the table and of its container, and the scroll of the container. */
function useTableOverflow(containerRef: React.RefObject<HTMLDivElement | null>): TableOverflow {
  const [overflow, setOverflow] = React.useState(FITS)

  React.useEffect(() => {
    const container = containerRef.current
    if (!container) {
      return undefined
    }
    function update() {
      if (!container) {
        return
      }
      const next = measureOverflow(container)
      setOverflow((current) => (sameOverflow(current, next) ? current : next))
    }
    update()
    // Where `ResizeObserver` does not exist (the jsdom of a test), the table is measured
    // once and on each scroll.
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update)
    observer?.observe(container)
    if (observer && container.firstElementChild) {
      observer.observe(container.firstElementChild)
    }
    container.addEventListener('scroll', update, { passive: true })

    return () => {
      observer?.disconnect()
      container.removeEventListener('scroll', update)
    }
  }, [containerRef])

  return overflow
}

/*
 * A table wider than its container fades the edge where columns are hidden: a mask, so the
 * fade shows on any ground. The mask reaches past the container by the width of its focus
 * ring and a pixel, where the ring is drawn, and keeps that band opaque: the second layer,
 * added to the first, keeps the top and bottom of the ring whole above and below the fades.
 */
const RING_ROOM = 'calc(var(--focus-ring-width) + 1px)'
const FADE = 'calc(var(--spacing) * 6)'
const FADE_MASK: React.CSSProperties = {
  maskImage: [
    `linear-gradient(to right, black ${RING_ROOM}, var(--table-fade-start, black) ${RING_ROOM}, black calc(${RING_ROOM} + ${FADE}), black calc(100% - ${RING_ROOM} - ${FADE}), var(--table-fade-end, black) calc(100% - ${RING_ROOM}), black calc(100% - ${RING_ROOM}))`,
    `linear-gradient(black ${RING_ROOM}, transparent ${RING_ROOM}, transparent calc(100% - ${RING_ROOM}), black calc(100% - ${RING_ROOM}))`,
  ].join(', '),
  maskClip: 'no-clip',
  maskOrigin: 'border-box',
  maskPosition: `calc(-1 * ${RING_ROOM}) calc(-1 * ${RING_ROOM})`,
  maskSize: `calc(100% + 2 * ${RING_ROOM}) calc(100% + 2 * ${RING_ROOM})`,
  maskRepeat: 'no-repeat',
}

function Table({ className, ...props }: React.ComponentProps<'table'>) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const captionId = React.useId()
  const { overflows, hiddenStart, hiddenEnd, captionId: namedBy } = useTableOverflow(containerRef)

  // Only a table that scrolls is a stop of the keyboard, so that the arrows scroll it, and
  // a region, named by its caption or else by the label of the table.
  const region = overflows
    ? {
        role: 'region',
        tabIndex: 0,
        'aria-labelledby': namedBy ?? props['aria-labelledby'],
        'aria-label': namedBy ? undefined : props['aria-label'],
        style: FADE_MASK,
      }
    : {}

  return (
    <TableCaptionIdContext value={captionId}>
      <div
        ref={containerRef}
        data-slot="table-container"
        data-fade-start={hiddenStart ? '' : undefined}
        data-fade-end={hiddenEnd ? '' : undefined}
        className="relative w-full overflow-x-auto outline-none focus-visible:outline-hidden focus-visible:ring-focus focus-visible:ring-ring data-fade-start:[--table-fade-start:transparent] data-fade-end:[--table-fade-end:transparent]"
        {...region}
      >
        <table
          data-slot="table"
          className={cn('w-full caption-top text-body tabular-nums', className)}
          {...props}
        />
      </div>
    </TableCaptionIdContext>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
  return <thead data-slot="table-header" className={cn('[&_tr]:border-b', className)} {...props} />
}

function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) {
  return (
    <tbody
      data-slot="table-body"
      className={cn('[&_tr:last-child]:border-0', className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<'tfoot'>) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn('border-t bg-muted/50 text-label [&>tr]:last:border-b-0', className)}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<'tr'>) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        // Only a row of the body tints on hover: the header and the total are not rows one
        // points at. An open row joins its detail row below it: no line between them.
        'border-b transition-colors in-data-[slot=table-body]:hover:bg-muted has-aria-expanded:border-b-0 has-aria-expanded:bg-muted data-[state=selected]:bg-border',
        className,
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<'th'>) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        // The header row is as tall as a control; a row header in the body takes the padding
        // of a cell, so that a row is as tall with one as without.
        'px-2 py-cell text-left align-middle text-label whitespace-nowrap text-text [thead_&]:h-control [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-0.5 [&>[role=checkbox]]:scroll-mx-2',
        className,
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<'td'>) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        'px-2 py-cell align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-0.5 [&>[role=checkbox]]:scroll-mx-2',
        className,
      )}
      {...props}
    />
  )
}

function TableCaption({ id, className, ...props }: React.ComponentProps<'caption'>) {
  const contextId = React.useContext(TableCaptionIdContext)

  return (
    <caption
      id={id ?? contextId}
      data-slot="table-caption"
      className={cn('mb-4 text-left text-body text-text-muted', className)}
      {...props}
    />
  )
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption }
