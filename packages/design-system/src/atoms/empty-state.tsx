import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import {
  type ComponentProps,
  createContext,
  isValidElement,
  type ReactNode,
  use,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react'

import { cn } from '@portflow/design-system/lib/utils'

/** The id a title takes when it has none, and how it tells the empty state its id. */
type EmptyStateTitleIds = Readonly<{
  fallbackId: string
  setTitleId: (id: string | undefined) => void
}>

const EmptyStateTitleContext = createContext<EmptyStateTitleIds | null>(null)

const emptyStateVariants = cva('flex w-full flex-col items-center gap-2 p-4 text-center sm:p-6', {
  variants: {
    variant: {
      // On the page: a dashed box marks where the content will be.
      default: 'rounded-card border border-dashed border-border-strong',
      // Inside a surface (a card, a table): the surface is the box, so none is drawn.
      plain: '',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

type EmptyStateProps = ComponentProps<'section'> & VariantProps<typeof emptyStateVariants>

/**
 * What a list or a page shows when there is nothing to show yet, and what to do about it.
 * A region named by its title: the `aria-labelledby` of a caller wins.
 */
export function EmptyState({ className, variant = 'default', ...props }: EmptyStateProps) {
  const fallbackId = useId()
  const [titleId, setTitleId] = useState<string>()
  const titleIds = useMemo(() => ({ fallbackId, setTitleId }), [fallbackId])

  return (
    <EmptyStateTitleContext value={titleIds}>
      <section
        aria-labelledby={titleId}
        data-variant={variant}
        className={cn(emptyStateVariants({ variant }), className)}
        {...props}
      />
    </EmptyStateTitleContext>
  )
}

type EmptyStateTitleProps = ComponentProps<'h2'> & {
  /** Renders its child, another heading (an `h3` inside a section), with the title's look. */
  asChild?: boolean
}

/** The `id` of the heading a title is given with `asChild`, if it has one. */
function idOfChild(children: ReactNode) {
  if (!isValidElement<{ id?: string }>(children)) {
    return undefined
  }

  return children.props.id
}

/**
 * What is missing, an `h2`, or the heading it is given with `asChild`. It names the empty
 * state, by its own `id` or that of its `asChild` heading when it has one.
 */
export function EmptyStateTitle({
  className,
  id,
  asChild = false,
  children,
  ...props
}: EmptyStateTitleProps) {
  const titleIds = use(EmptyStateTitleContext)
  const childId = asChild ? idOfChild(children) : undefined
  const titleId = id ?? childId ?? titleIds?.fallbackId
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

  const Comp = asChild ? Slot.Root : 'h2'

  return (
    <Comp id={titleId} className={cn('text-section-title wrap-anywhere', className)} {...props}>
      {children}
    </Comp>
  )
}

export function EmptyStateDescription({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      className={cn('max-w-prose text-body wrap-anywhere text-text-muted', className)}
      {...props}
    />
  )
}

/** The action that fills the empty state: create the first item, change the filters. */
export function EmptyStateActions({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('mt-2 flex flex-wrap justify-center gap-2', className)} {...props} />
}
