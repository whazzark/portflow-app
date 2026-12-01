import type { ComponentProps } from 'react'

import { cn } from '@portflow/design-system/lib/utils'

/**
 * The frame of the screens a user sees before the app layout: the `main` of the page,
 * its content centred on a decorative picture (a CSS background: no image, no name). Slots only: the screen puts the logo and the column inside.
 */
export function AccessLayout({ className, ...props }: ComponentProps<'main'>) {
  return (
    <main
      className={cn(
        'flex min-h-svh w-full flex-col items-center justify-center gap-6 bg-background bg-access bg-cover bg-center p-4 text-text md:p-8',
        className,
      )}
      {...props}
    />
  )
}

/**
 * The Portflow logo above the column: one image named "Portflow" (a `span` with the role
 * `img`, its picture a CSS background that follows the theme, so the name is written once
 * and read once). Not a heading: the title stays the only `h1`. It takes no content.
 */
export function AccessLayoutProduct({
  className,
  ...props
}: Omit<ComponentProps<'span'>, 'children' | 'role' | 'aria-label'>) {
  return (
    // An `img` takes one file in `src`, not one per theme: the picture is a token, so the
    // name is written once here and the theme stays in the stylesheet.
    <span
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="img"
      aria-label="Portflow"
      className={cn(
        'block aspect-[1138/335] h-24 max-w-full bg-(image:--access-logo-image) bg-contain bg-center bg-no-repeat',
        className,
      )}
      {...props}
    />
  )
}

/** The column: a surface that holds the title, the description and the content. */
export function AccessLayoutColumn({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'flex w-full max-w-md min-w-0 flex-col gap-4 rounded-card border bg-surface p-6 text-text wrap-anywhere shadow-raised',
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
