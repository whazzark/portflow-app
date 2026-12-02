// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { compile } from 'tailwindcss'
import { beforeAll, describe, expect, test } from 'vitest'

import {
  RADIUS_ROLES,
  RING_WIDTH_ROLES,
  SHADOW_ROLES,
  SPACING_ROLES,
  THEMES,
  TYPE_ROLES,
} from '@portflow/design-system/styles/constants'

/*
 * The utilities `theme.css` gives a consumer: the semantic ones, which name a role, and
 * the raw scale, kept until the atoms have moved to the semantic ones.
 */

const STYLES = fileURLToPath(new URL('./', import.meta.url))
const PACKAGE = join(STYLES, '..', '..')
const TOKENS = readFileSync(join(STYLES, 'tokens.css'), 'utf8')

/** Resolves `@import` as a consumer's bundler does: a package by its `style` export. */
async function loadStylesheet(id: string, base: string) {
  if (id.startsWith('.')) {
    const path = join(base, id)

    return { path, base: dirname(path), content: readFileSync(path, 'utf8') }
  }
  const root = join(PACKAGE, 'node_modules', id)
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
  const path = join(root, manifest.style ?? manifest.exports['.'].style)

  return { path, base: dirname(path), content: readFileSync(path, 'utf8') }
}

let build: (candidates: string[]) => string

beforeAll(async () => {
  const compiler = await compile(`@import 'tailwindcss';\n@import './theme.css';`, {
    base: STYLES,
    loadStylesheet,
  })
  build = (candidates) => compiler.build(candidates)
})

/**
 * The declarations of the rule of one utility, as `property: value` lines, with those of
 * the blocks nested in it (the `@supports` Tailwind adds for a `color-mix()`).
 */
function rule(utility: string): string {
  const css = build([utility])
  const body = new RegExp(String.raw`\.${utility}\s*\{([\s\S]*?)\n\}`).exec(css)?.[1] ?? ''

  return body.trim()
}

describe('the semantic utilities', () => {
  test.each(TYPE_ROLES)('text-%s sets the size, the line height and the weight', (role) => {
    const declarations = rule(`text-${role}`)
    expect(declarations).toMatch(/font-size:/)
    expect(declarations).toMatch(/line-height:/)
    expect(declarations).toMatch(/font-weight:/)
  })

  test.each(RADIUS_ROLES)('rounded-%s sets a radius', (role) => {
    expect(rule(`rounded-${role}`)).toMatch(/border-radius:/)
  })

  test.each(SHADOW_ROLES)('shadow-%s sets a shadow', (role) => {
    expect(rule(`shadow-${role}`)).toMatch(/box-shadow:/)
  })

  test.each([
    ['bg-info', /background-color: var\(--info\)/],
    ['text-info-foreground', /color: var\(--info-text\)/],
  ])('%s draws the info colour', (utility, declaration) => {
    expect(rule(utility)).toMatch(declaration)
  })

  test('bg-skeleton fills a skeleton with its own colour', () => {
    expect(rule('bg-skeleton')).toMatch(/background-color: var\(--skeleton\)/)
  })

  // The fill of a skeleton, decided in issue #50: the values of the border, in a token
  // of its own so that it can be tuned apart.
  test.each([
    ['light', '#d3dbe2'],
    ['dark', '#2b333b'],
  ])('the %s theme declares the fill of a skeleton', (theme, value) => {
    expect(block(`[data-theme='${theme}']`).get('skeleton')).toBe(value)
  })
})

/**
 * The `--name: value` declarations of the first block whose selector holds `selector`,
 * or, with `exact`, whose selector is `selector` alone.
 */
function block(selector: string, exact = false): Map<string, string> {
  const blocks = [...TOKENS.replaceAll(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  const body =
    blocks.find(([, head = '']) =>
      exact ? head.trim() === selector : head.includes(selector),
    )?.[2] ?? ''

  return new Map(
    [...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name = '', value = '']) => [
      name,
      value.trim(),
    ]),
  )
}

describe('the type sizes of the tokens', () => {
  const sizes = block(':root', true)

  test.each(['page-title', 'section-title', 'body', 'control', 'label'])(
    'text-%s reads its size from the tokens',
    (role) => {
      expect(rule(`text-${role}`)).toMatch(
        new RegExp(String.raw`font-size: var\(--type-${role}-size\)`),
      )
      expect(sizes.get(`type-${role}-size`)).toBeDefined()
      expect(sizes.get(`type-${role}-line-height`)).toBeDefined()
    },
  )

  test.each(['sans', 'mono'])('font-%s reads its typeface from the tokens', (family) => {
    expect(build([`font-${family}`])).toContain(`--font-${family}: var(--type-family-${family})`)
    expect(sizes.get(`type-family-${family}`)).toBeDefined()
  })

  test('no density is chosen on the document: the sizes are the same everywhere', () => {
    expect(TOKENS).not.toMatch(/data-density|pointer:\s*coarse/)
  })
})

describe('the width of the focus ring', () => {
  // One width for every focus ring: an atom names the role, never a raw `ring-2` or `ring-3`.
  test('ring-focus draws the focus ring at the width of the tokens', () => {
    const declarations = rule('ring-focus')
    expect(declarations).toMatch(
      /--tw-ring-shadow: .*calc\(var\(--focus-ring-width\) \+ var\(--tw-ring-offset-width\)\)/,
    )
    expect(declarations).toMatch(/box-shadow:/)
    expect(block(':root', true).get('focus-ring-width')).toBeDefined()
  })

  test('no component of the package writes a raw ring width', () => {
    const SOURCE = new URL('../', import.meta.url)
    const RAW_WIDTH = /(?:^|[\s'"`:])ring-(?:\d+|\[[^\]]*\])!?(?=[\s'"`]|$)/
    const refused = readdirSync(SOURCE, { recursive: true, encoding: 'utf8' })
      .filter((path) => /\.tsx?$/.test(path) && !/\.test\.tsx?$/.test(path))
      .flatMap((path) =>
        readFileSync(new URL(path, SOURCE), 'utf8')
          .split('\n')
          .flatMap((line, index) => (RAW_WIDTH.test(line) ? [`${path}:${index + 1}`] : [])),
      )

    expect(refused).toEqual([])
  })
})

describe('the raw scale, until the atoms have moved', () => {
  test.each([
    ['text-sm', /font-size:/],
    ['text-2xl', /font-size:/],
    ['rounded-md', /border-radius:/],
    ['shadow-xs', /box-shadow:/],
  ])('%s still works', (utility, declaration) => {
    expect(rule(utility)).toMatch(declaration)
  })
})

describe('the roles that cn knows', () => {
  const THEME = readFileSync(join(STYLES, 'theme.css'), 'utf8')
  const RAW = /^(xs|sm|md|lg|xl|2xl|base)$/

  /** The names `theme.css` declares under a namespace, the raw steps aside. */
  function names(namespace: string): string[] {
    const declared = [
      ...THEME.matchAll(new RegExp(String.raw`--${namespace}-([a-z0-9]+(?:-[a-z0-9]+)*):`, 'g')),
    ]

    return [
      ...new Set(declared.map(([, name = '']) => name).filter((name) => !RAW.test(name))),
    ].toSorted()
  }

  test.each([
    ['text', TYPE_ROLES],
    ['radius', RADIUS_ROLES],
    ['shadow', SHADOW_ROLES],
    ['spacing', SPACING_ROLES],
    ['ring-width', RING_WIDTH_ROLES],
  ])('every semantic %s of theme.css is listed in constants.ts', (namespace, roles) => {
    expect(names(namespace)).toEqual([...roles].toSorted())
  })
})

/** A shadow with the colour of a theme put in, and a half of that colour worked out. */
function resolve(value: string, colour: string): string {
  const alpha = Number(/\/\s*([\d.]+)\)$/.exec(colour)?.[1])

  return value
    .replaceAll(
      'color-mix(in srgb, var(--shadow-color) 50%, transparent)',
      `rgb(0 0 0 / ${alpha / 2})`,
    )
    .replaceAll('var(--shadow-color)', colour)
}

describe('the colour of the shadows', () => {
  const SHADOWS = ['xs', 'sm', 'md', 'lg', ...SHADOW_ROLES]
  // The shadows as they were before the colour followed the theme: light must render
  // them unchanged.
  const BEFORE: Record<string, string> = {
    xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    sm: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    control: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    raised: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    overlay: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    dialog: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  }
  const THEME = readFileSync(join(STYLES, 'theme.css'), 'utf8')

  /** The value `theme.css` gives a shadow. */
  function shadow(name: string): string {
    return (
      new RegExp(String.raw`--shadow-${name}:\s*([^;]+);`)
        .exec(THEME)?.[1]
        ?.replaceAll(/\s+/g, ' ') ?? ''
    )
  }

  test.each(THEMES)('the %s theme declares the colour of its shadows', (theme) => {
    expect(block(`[data-theme='${theme}']`).get('shadow-color')).toBeDefined()
  })

  test('the dark theme draws its shadows darker, so that they show on a dark page', () => {
    expect(block(`[data-theme='dark']`).get('shadow-color')).toBe('rgb(0 0 0 / 0.5)')
  })

  test.each(SHADOWS)('shadow-%s takes the colour of the theme', (name) => {
    expect(shadow(name)).toMatch(/var\(--shadow-color\)/)
    expect(shadow(name)).not.toMatch(/rgb\(/)
    expect(rule(`shadow-${name}`)).toMatch(/--shadow-color/)
  })

  test('the light theme draws the shadows as before', () => {
    const colour = block(`[data-theme='light']`).get('shadow-color') ?? ''
    for (const name of SHADOWS) {
      expect(resolve(shadow(name), colour)).toBe(BEFORE[name])
    }
  })
})

/** The `color-scheme` the block of a theme declares. */
function scheme(theme: string): string | undefined {
  const blocks = [...TOKENS.replaceAll(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  const body = blocks.find(([, head = '']) => head.includes(`[data-theme='${theme}']`))?.[2]

  return /(?:^|;|\s)color-scheme:\s*([^;]+);/.exec(body ?? '')?.[1]?.trim()
}

describe('the colour scheme of the browser', () => {
  test.each([
    ['light', 'light'],
    ['dark', 'dark'],
  ])('the %s theme draws the controls and scrollbars of the browser %s', (theme, expected) => {
    expect(scheme(theme)).toBe(expected)
  })
})

describe('the dark variant', () => {
  // A theme set on an element wins over the theme of its ancestors: a light panel inside
  // a dark document takes no `dark:` class, a dark panel inside a light one takes them.
  const SCOPE = "@scope ([data-theme='dark']) to ([data-theme]:not([data-theme='dark']))"

  test('dark: applies up to the nearest element that sets another theme', () => {
    const css = build(['dark:bg-input/30'])
    const scoped = css.slice(css.indexOf(SCOPE))

    expect(css).toContain(SCOPE)
    expect(scoped).toMatch(/\.dark\\:bg-input\\\/30:where\(:scope, :scope \*\)\s*\{/)
  })

  test('dark: adds no specificity to the class it prefixes', () => {
    expect(build(['dark:hover:bg-input/35'])).toMatch(
      /\.dark\\:hover\\:bg-input\\\/35:where\(:scope, :scope \*\):hover\s*\{/,
    )
  })
})
