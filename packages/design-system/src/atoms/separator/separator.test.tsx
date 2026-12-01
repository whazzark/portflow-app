import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { Separator } from '@portflow/design-system/atoms/separator'

test('a separator is decorative by default: a screen reader skips it', () => {
  render(<Separator />)

  expect(screen.queryByRole('separator')).toBeNull()
})

test('a separator that is not decorative is announced, with its orientation', () => {
  render(<Separator decorative={false} orientation="vertical" />)

  expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical')
})

// Its hairline is a fill, which forced colours paint as the page: it takes the colour of
// the text there, so that it stays seen.
test('a separator stays seen in forced colours', () => {
  render(<Separator decorative={false} />)

  expect(screen.getByRole('separator')).toHaveClass('bg-border', 'forced-colors:bg-[CanvasText]')
})
