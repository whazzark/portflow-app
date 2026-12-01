import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { Separator } from '@portflow/design-system/atoms/separator'

test('a separator is decorative by default: no role, a 1px hairline in the border colour', () => {
  render(<Separator data-testid="separator" />)

  const separator = screen.getByTestId('separator')
  expect(screen.queryByRole('separator')).not.toBeInTheDocument()
  expect(separator).toHaveAttribute('data-orientation', 'horizontal')
  expect(separator).toHaveClass('bg-border', 'data-[orientation=horizontal]:h-px')
})

test('a separator that is not decorative is read as one, in its orientation', () => {
  render(<Separator decorative={false} orientation="vertical" />)

  expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical')
})
