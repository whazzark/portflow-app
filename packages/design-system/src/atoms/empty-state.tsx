import {
  type ComponentProps,
  createContext,
  use,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react'

import { cn } from '@portflow/design-system/lib/utils'

/** The id a title takes when it has none, and how it tells the empty state its id. */
type EmptyStateTitleIds = {
  fallbackId: string
  setTitleId: (id: string | undefined) => void
}

const EmptyStateTitleContext = createContext<EmptyStateTitleIds | null>(null)

/**
 * What a list or a page shows when there is nothing to show yet, and what to do about it.
 * A region named by its title: the `aria-labelledby` of a caller wins.
 */
export function EmptyState({ className, ...props }: ComponentProps<'section'>) {
  const fallbackId = useId()
  const [titleId, setTitleId] = useState<string>()
  const titleIds = useMemo(() => ({ fallbackId, setTitleId }), [fallbackId])

  return (
    <EmptyStateTitleContext value={titleIds}>
      <section
        aria-labelledby={titleId}
        className={cn(
          'flex w-full flex-col items-start gap-3 rounded-card border border-dashed border-border-strong p-6',
          className,
        )}
        {...props}
      />
    </EmptyStateTitleContext>
  )
}

/** What is missing. It names the empty state, by its own `id` when it has one. */
export function EmptyStateTitle({ className, id, children, ...props }: ComponentProps<'h2'>) {
  const titleIds = use(EmptyStateTitleContext)
  const titleId = id ?? titleIds?.fallbackId
  const setTitleId = titleIds?.setTitleId

  // Before the first paint, so that the region is never shown without its name.
  useLayoutEffect(() => {
    if (setTitleId === undefined) {
      return
    }

    setTitleId(titleId)

    return () => {
      setTitleId(undefined)
    }
  }, [titleId, setTitleId])

  return (
    <h2 id={titleId} className={cn('text-section-title wrap-anywhere', className)} {...props}>
      {children}
    </h2>
  )
}

export function EmptyStateDescription({ className, ...props }: ComponentProps<'p'>) {
  return <p className={cn('text-body wrap-anywhere text-text-muted', className)} {...props} />
}

/** The action that fills the empty state: create the first item, change the filters. */
export function EmptyStateActions({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('flex flex-wrap gap-2', className)} {...props} />
}
