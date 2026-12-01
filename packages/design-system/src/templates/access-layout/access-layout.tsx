import type { ComponentProps } from 'react'

import { cn } from '@portflow/design-system/lib/utils'

/**
 * The frame of the screens a user sees before the app layout: the `main` of the page,
 * its content centred. Slots only: the screen puts the product name and the column inside.
 */
export function AccessLayout({ className, ...props }: ComponentProps<'main'>) {
  return (
    <main
      className={cn(
        'mx-auto flex min-h-svh w-full max-w-md flex-col items-center justify-center gap-6 bg-background p-4 text-text md:p-8',
        className,
      )}
      {...props}
    />
  )
}

/** The product name above the column: a paragraph, so that the title stays the only `h1`. */
export function AccessLayoutProduct({ className, ...props }: ComponentProps<'p'>) {
  return <p className={cn('text-section-title text-text', className)} {...props} />
}

/** The column: a surface that holds the title, the description and the content. */
export function AccessLayoutColumn({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'flex w-full min-w-0 flex-col gap-4 rounded-card border bg-surface p-6 text-text wrap-anywhere shadow-raised',
        className,
      )}
      {...props}
    />
  )
}

export function AccessLayoutTitle({ className, children, ...props }: ComponentProps<'h1'>) {
  return (
    <h1 className={cn('text-page-title text-pretty', className)} {...props}>
      {children}
    </h1>
  )
}

export function AccessLayoutDescription({ className, ...props }: ComponentProps<'p'>) {
  return <p className={cn('text-body text-text-muted', className)} {...props} />
}
