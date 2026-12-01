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

/** The id a title takes when it has none, and how it tells the error state its id. */
type ErrorStateTitleIds = Readonly<{
  fallbackId: string
  setTitleId: (id: string | undefined) => void
}>

const ErrorStateTitleContext = createContext<ErrorStateTitleIds | null>(null)

const errorStateVariants = cva('flex w-full flex-col items-center gap-2 p-4 text-center sm:p-6', {
  variants: {
    variant: {
      // On the page: a box bordered in danger.
      default: 'rounded-card border border-danger bg-surface',
      // Inside a surface (a card, a table): the surface is the box, so none is drawn.
      plain: '',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

type ErrorStateProps = ComponentProps<'div'> & VariantProps<typeof errorStateVariants>

/**
 * What a section or a page shows when its data could not be read: an alert, read out
 * when it appears, with the message and a way to try again. Named by its title when it
 * has one: the `aria-labelledby` of a caller wins.
 */
export function ErrorState({ className, variant = 'default', ...props }: ErrorStateProps) {
  const fallbackId = useId()
  const [titleId, setTitleId] = useState<string>()
  const titleIds = useMemo(() => ({ fallbackId, setTitleId }), [fallbackId])

  return (
    <ErrorStateTitleContext value={titleIds}>
      <div
        role="alert"
        aria-labelledby={titleId}
        data-variant={variant}
        className={cn(errorStateVariants({ variant }), className)}
        {...props}
      />
    </ErrorStateTitleContext>
  )
}

type ErrorStateTitleProps = ComponentProps<'h2'> & {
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
 * What could not be read, an `h2`, or the heading it is given with `asChild`. It names
 * the error state, by its own `id` or that of its `asChild` heading when it has one.
 */
export function ErrorStateTitle({
  className,
  id,
  asChild = false,
  children,
  ...props
}: ErrorStateTitleProps) {
  const titleIds = use(ErrorStateTitleContext)
  const childId = asChild ? idOfChild(children) : undefined
  const titleId = id ?? childId ?? titleIds?.fallbackId
  const setTitleId = titleIds?.setTitleId

  // Before the first paint, so that the alert is never shown without its name.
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

/** What went wrong, in the words of the user. */
export function ErrorStateMessage({ className, ...props }: ComponentProps<'p'>) {
  return <p className={cn('max-w-prose text-body wrap-anywhere text-text', className)} {...props} />
}

/** The way out of the error: usually a button that tries again. */
export function ErrorStateActions({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('mt-2 flex flex-wrap justify-center gap-2', className)} {...props} />
}
