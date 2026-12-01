import { cva } from 'class-variance-authority'

// A list longer than its container (a phone width) scrolls inside itself, never the page;
// `justify-center-safe` keeps its first tab reachable then. Its 3px padding holds the
// focus ring of a tab, so that a scrolling list does not cut it.
export const tabsListVariants = cva(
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
