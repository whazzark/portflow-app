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

test('the picture of the access layout is the dark one, whatever the theme', () => {
  const shared = /\n:root \{([^}]*)\}/.exec(TOKENS)?.[1] ?? ''

  expect(shared).toContain("--access-background-image: url('./access-background-dark.webp');")
  expect(existsSync(new URL('../../styles/access-background-dark.webp', import.meta.url))).toBe(
    true,
  )
  for (const theme of THEMES) {
    expect(block(theme)).not.toContain('--access-background-image')
  }
})

test.each(THEMES)('the %s theme sets the full logo, a webp beside tokens.css', (theme) => {
  const url = /--access-logo-image:[^;]*url\('\.\/([\w-]+\.webp)'\)/.exec(block(theme))

  expect(url, 'url() of a webp beside tokens.css').not.toBeNull()
  expect(existsSync(new URL(`../../styles/${url?.[1]}`, import.meta.url))).toBe(true)
})

test('the two themes use two different full logo files', () => {
  const files = THEMES.map(
    (theme) => /--access-logo-image:[^;]*url\('\.\/([\w-]+\.webp)'\)/.exec(block(theme))?.[1],
  )

  expect(new Set(files).size).toBe(THEMES.length)
})

test.each(THEMES)(
  'the %s theme sets the mark of both layouts, a webp beside tokens.css',
  (theme) => {
    const url = /--app-logo-image:[^;]*url\('\.\/([\w-]+\.webp)'\)/.exec(block(theme))

    expect(url, 'url() of a webp beside tokens.css').not.toBeNull()
    expect(existsSync(new URL(`../../styles/${url?.[1]}`, import.meta.url))).toBe(true)
  },
)

test('the two themes use two different mark files', () => {
  const files = THEMES.map(
    (theme) => /--app-logo-image:[^;]*url\('\.\/([\w-]+\.webp)'\)/.exec(block(theme))?.[1],
  )

  expect(new Set(files).size).toBe(THEMES.length)
})
