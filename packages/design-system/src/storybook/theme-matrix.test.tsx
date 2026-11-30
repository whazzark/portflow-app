import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'

import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'
import { DENSITIES, THEMES } from '@portflow/design-system/styles/constants'

const PANELS = THEMES.flatMap((theme) => DENSITIES.map((density) => [theme, density] as const))

test('the matrix renders one panel per theme and density', () => {
  render(
    <ThemeMatrix>
      <p>Content</p>
    </ThemeMatrix>,
  )

  expect(screen.getAllByRole('region')).toHaveLength(THEMES.length * DENSITIES.length)
  expect(screen.getAllByText('Content')).toHaveLength(THEMES.length * DENSITIES.length)
})

test.each(PANELS)(
  'the %s theme, %s density panel sets its own theme and density',
  (theme, density) => {
    render(
      <ThemeMatrix>
        <p>Content</p>
      </ThemeMatrix>,
    )
    const name = `${theme} theme, ${density} density`
    const panel = screen.getByRole('region', { name })

    expect(panel).toHaveAttribute('data-theme', theme)
    expect(panel).toHaveAttribute('data-density', density)
    expect(within(panel).getByRole('heading', { name })).toBeInTheDocument()
    expect(within(panel).getByText('Content')).toBeInTheDocument()
  },
)

test('a panel draws its own page, so that it does not take the theme of the document', () => {
  render(
    <ThemeMatrix>
      <p>Content</p>
    </ThemeMatrix>,
  )

  for (const panel of screen.getAllByRole('region')) {
    expect(panel).toHaveClass('bg-background', 'text-text')
  }
})

test('a surface puts its content on the surface of the panel', () => {
  render(
    <ThemeMatrix>
      <ThemeMatrixSurface>
        <p>On a surface</p>
      </ThemeMatrixSurface>
    </ThemeMatrix>,
  )

  for (const content of screen.getAllByText('On a surface')) {
    expect(content.parentElement).toHaveClass('bg-surface')
  }
})
