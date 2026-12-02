import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'

import {
  AccessLayout,
  AccessLayoutColumn,
  AccessLayoutDescription,
  AccessLayoutHeader,
  AccessLayoutProduct,
  AccessLayoutTitle,
} from '@portflow/design-system/templates/access-layout'

test('the access layout is one main landmark with the product name, the title and the content', () => {
  render(
    <AccessLayout>
      <AccessLayoutColumn>
        <AccessLayoutHeader>
          <AccessLayoutProduct />
          <AccessLayoutTitle>Welcome back</AccessLayoutTitle>
          <AccessLayoutDescription>Use your account to continue.</AccessLayoutDescription>
        </AccessLayoutHeader>
        <button type="button">Continue</button>
      </AccessLayoutColumn>
    </AccessLayout>,
  )

  const main = screen.getByRole('main')

  expect(screen.getAllByRole('main')).toHaveLength(1)
  expect(within(main).getByRole('img', { name: 'Portflow' })).toBeVisible()
  expect(within(main).getAllByRole('heading', { level: 1 })).toHaveLength(1)
  expect(within(main).getByRole('heading', { level: 1, name: 'Welcome back' })).toBeVisible()
  expect(within(main).getByText('Use your account to continue.')).toBeVisible()
  expect(within(main).getByRole('button', { name: 'Continue' })).toBeVisible()
})

test('the mark is not a heading, so that the title is the only h1', () => {
  render(
    <AccessLayout>
      <AccessLayoutColumn>
        <AccessLayoutHeader>
          <AccessLayoutProduct />
          <AccessLayoutTitle>Reset your password</AccessLayoutTitle>
        </AccessLayoutHeader>
      </AccessLayoutColumn>
    </AccessLayout>,
  )

  expect(screen.queryByRole('heading', { name: 'Portflow' })).toBeNull()
  expect(screen.getAllByRole('heading')).toHaveLength(1)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Reset your password')
  expect(screen.getAllByRole('main')).toHaveLength(1)
})

test('the column holds content with no title and no description', () => {
  render(
    <AccessLayout>
      <AccessLayoutColumn>
        <p>Your link has expired.</p>
      </AccessLayoutColumn>
    </AccessLayout>,
  )

  expect(screen.getByRole('main')).toContainElement(screen.getByText('Your link has expired.'))
  expect(screen.queryByRole('heading')).toBeNull()
})

test('the column breaks a long unbroken word instead of overflowing on a phone', () => {
  render(
    <AccessLayout>
      <AccessLayoutColumn data-testid="column">
        <AccessLayoutDescription>
          We sent a link to a.very.long.address.of.a.mailbox@example.org
        </AccessLayoutDescription>
      </AccessLayoutColumn>
    </AccessLayout>,
  )

  expect(screen.getByTestId('column')).toHaveClass('wrap-anywhere')
})

test('the picture beside the column is decorative: it adds no image, name or element', () => {
  render(
    <AccessLayout>
      <AccessLayoutColumn>
        <AccessLayoutTitle>Welcome back</AccessLayoutTitle>
      </AccessLayoutColumn>
    </AccessLayout>,
  )

  const main = screen.getByRole('main')

  expect(screen.queryByRole('img')).toBeNull()
  expect(main.querySelector('img, picture, svg, canvas, video')).toBeNull()
  expect(main.children).toHaveLength(1)
  expect(main).not.toHaveAccessibleName()
  expect(main.className).toContain('before:bg-(image:--access-background-image)')
})

test('the mark is one image named Portflow, read once, whatever the theme', () => {
  render(
    <AccessLayout>
      <AccessLayoutColumn>
        <AccessLayoutHeader>
          <AccessLayoutProduct />
          <AccessLayoutTitle>Welcome back</AccessLayoutTitle>
        </AccessLayoutHeader>
      </AccessLayoutColumn>
    </AccessLayout>,
  )

  const main = screen.getByRole('main')

  expect(screen.getAllByRole('img')).toHaveLength(1)
  expect(screen.getByRole('img', { name: 'Portflow' })).toBeInTheDocument()
  expect(main.querySelectorAll('img, picture, svg')).toHaveLength(0)
})

test('the access layout shows the mark of the theme alone, not the full logo', () => {
  render(
    <AccessLayoutHeader>
      <AccessLayoutProduct />
    </AccessLayoutHeader>,
  )

  const classes = screen.getByRole('img', { name: 'Portflow' }).className

  expect(classes).toContain('bg-(image:--app-logo-image)')
  expect(classes).not.toContain('--access-logo-image')
})
