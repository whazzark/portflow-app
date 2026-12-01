// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs'

import { expect, test } from 'vitest'

import { THEMES } from '@portflow/design-system/styles/constants'

const TOKENS = readFileSync(new URL('../../styles/tokens.css', import.meta.url), 'utf8')

/** The block of tokens of a theme: from its selector to the closing brace. */
function block(theme: string): string {
  const start = TOKENS.indexOf(`[data-theme='${theme}'] {`)
  expect(start, `${theme} block`).toBeGreaterThan(-1)

  return TOKENS.slice(start, TOKENS.indexOf('}', start))
}

test.each(THEMES)(
  'the %s theme sets the picture of the access layout, a file of the package',
  (theme) => {
    const url = /--access-background-image:[^;]*url\('\.\/([\w-]+\.webp)'\)/.exec(block(theme))

    expect(url, 'url() of a webp beside tokens.css').not.toBeNull()
    expect(existsSync(new URL(`../../styles/${url?.[1]}`, import.meta.url))).toBe(true)
  },
)

test.each(THEMES)(
  'the %s theme sets the logo of the access layout, a webp beside tokens.css',
  (theme) => {
    const url = /--access-logo-image:[^;]*url\('\.\/([\w-]+\.webp)'\)/.exec(block(theme))

    expect(url, 'url() of a webp beside tokens.css').not.toBeNull()
    expect(existsSync(new URL(`../../styles/${url?.[1]}`, import.meta.url))).toBe(true)
  },
)

test('the two themes use two different logo files', () => {
  const files = THEMES.map(
    (theme) => /--access-logo-image:[^;]*url\('\.\/([\w-]+\.webp)'\)/.exec(block(theme))?.[1],
  )

  expect(new Set(files).size).toBe(THEMES.length)
})

test.each(THEMES)(
  'the %s theme sets the logo of the app layout, a webp beside tokens.css',
  (theme) => {
    const url = /--app-logo-image:[^;]*url\('\.\/([\w-]+\.webp)'\)/.exec(block(theme))

    expect(url, 'url() of a webp beside tokens.css').not.toBeNull()
    expect(existsSync(new URL(`../../styles/${url?.[1]}`, import.meta.url))).toBe(true)
  },
)

test('the two themes use two different app logo files', () => {
  const files = THEMES.map(
    (theme) => /--app-logo-image:[^;]*url\('\.\/([\w-]+\.webp)'\)/.exec(block(theme))?.[1],
  )

  expect(new Set(files).size).toBe(THEMES.length)
})
