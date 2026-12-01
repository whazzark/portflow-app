import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

import { Skeleton } from '@portflow/design-system/atoms/skeleton'

function renderSkeleton() {
  const { container } = render(<Skeleton className="h-control w-full" />)

  return container.querySelector('[data-slot=skeleton]')
}

test('a skeleton takes the radius of a control and its own fill, by their roles', () => {
  const skeleton = renderSkeleton()

  expect(skeleton).toHaveClass('rounded-control', 'bg-skeleton')
  expect(skeleton).not.toHaveClass('rounded-md', 'bg-accent', 'bg-surface-muted')
})

test('a skeleton stays still when the user asks for reduced motion', () => {
  const skeleton = renderSkeleton()

  expect(skeleton).toHaveClass('animate-pulse', 'motion-reduce:animate-none')
})

// Forced colours drop an author's background: a system colour is kept, so the shape stays.
test('a skeleton keeps its shape in forced colours', () => {
  const skeleton = renderSkeleton()

  expect(skeleton).toHaveClass('forced-colors:bg-[GrayText]')
})
