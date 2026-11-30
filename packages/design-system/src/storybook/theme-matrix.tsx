import { useId, type ReactNode } from 'react'

import { type Theme, THEMES } from '@portflow/design-system/styles/constants'

/*
 * The helper of the `Variants` story of every component: Storybook only, outside the
 * `exports` of the package, so that no app imports it.
 */

type ThemeMatrixPanelProps = Readonly<{ theme: Theme; children: ReactNode }>

/**
 * One theme. The panel sets it on itself and draws its own page and text from the
 * tokens, so that it renders the same whatever the toolbar chose.
 */
function ThemeMatrixPanel({ theme, children }: ThemeMatrixPanelProps) {
  const headingId = useId()

  return (
    <section
      data-theme={theme}
      aria-labelledby={headingId}
      className="flex min-w-0 flex-col gap-3 rounded-card border bg-background p-4 font-sans text-text"
    >
      <h2 id={headingId} className="text-caption text-text-muted">
        {theme} theme
      </h2>
      {children}
    </section>
  )
}

type ThemeMatrixProps = Readonly<{ children: ReactNode }>

/**
 * Renders its children once per theme, side by side: one column on a phone, one per
 * theme from `lg`. Overlays a component opens in a portal (dialog, select, tooltip,
 * toast) leave the panel and take the theme of the document.
 */
export function ThemeMatrix({ children }: ThemeMatrixProps) {
  return (
    <div className="grid gap-4 lg:auto-cols-fr lg:grid-flow-col">
      {THEMES.map((theme) => (
        <ThemeMatrixPanel key={theme} theme={theme}>
          {children}
        </ThemeMatrixPanel>
      ))}
    </div>
  )
}

type ThemeMatrixSurfaceProps = Readonly<{ children: ReactNode }>

/** The surface of a panel: what sits on the page, a card or a table. */
export function ThemeMatrixSurface({ children }: ThemeMatrixSurfaceProps) {
  return (
    <div className="flex flex-col gap-2 rounded-card border bg-surface p-3 text-text">
      {children}
    </div>
  )
}
