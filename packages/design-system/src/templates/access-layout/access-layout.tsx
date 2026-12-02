import type { ComponentProps } from 'react'

import { cn } from '@portflow/design-system/lib/utils'

/**
 * The frame of the screens a user sees before the app layout: the `main` of the page, on
 * `surface`. From `md`, a decorative picture on the left (a CSS background: no image, no
 * name, the same in both themes) and the column in the middle of the rest; below, the
 * column alone. It grows with a content taller than the window, and the picture stays at the
 * height of the window. Slots only: the screen puts the column inside.
 */
export function AccessLayout({ className, ...props }: ComponentProps<'main'>) {
  return (
    <main
      className={cn(
        'grid min-h-svh w-full grid-cols-1 items-center justify-items-center bg-surface text-text md:grid-cols-[47%_minmax(0,1fr)]',
        // As high as the window and kept in it while a taller content scrolls; never higher than
        // the layout, for a layout that is not a whole page.
        'before:sticky before:top-0 before:hidden before:h-[min(100%,100svh)] before:self-start before:justify-self-stretch before:bg-(image:--access-background-image) before:bg-cover before:bg-center md:before:block',
        className,
      )}
      {...props}
    />
  )
}

/**
 * The column: the heading, then the content, on the surface of the page, with no card. Up
 * to 20rem of content between its gutters.
 */
export function AccessLayoutColumn({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        // 20rem of content, plus the gutters: 23rem with 1.5rem on each side, 24rem with 2rem.
        'flex w-full max-w-92 min-w-0 flex-col gap-8 px-6 py-8 wrap-anywhere md:max-w-96 md:gap-10 md:px-8',
        className,
      )}
      {...props}
    />
  )
}

/** The heading of the column, centred: the mark, the title and the description. */
export function AccessLayoutHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn('flex flex-col items-center gap-2 text-center text-balance', className)}
      {...props}
    />
  )
}

/**
 * The Portflow mark, first in the header: one image named "Portflow" (a `span` with the
 * role `img`, its picture a CSS background that follows the theme, so the name is written
 * once and read once). Not a heading: the title stays the only `h1`. It takes no content.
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
        'block size-14 bg-(image:--app-logo-image) bg-contain bg-center bg-no-repeat not-last:mb-4 md:not-last:mb-6',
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
