// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'

import { describe, expect, test } from 'vitest'

import { THEMES, type Theme } from '@portflow/design-system/styles/constants'

/*
 * WCAG AA in every theme: 4.5:1 for text, 3:1 for what must be seen without being read
 * (the border of a control, the focus ring, a filled button against the page).
 * Run `pnpm --filter @portflow/design-system test contrast` to see the ratios.
 */

const TOKENS = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8')

const TEXT = 4.5
const NON_TEXT = 3

/** [foreground, background, minimum ratio]: the pairs the components draw. */
const PAIRS: [string, string, number][] = [
  ['text', 'background', TEXT],
  ['text', 'surface', TEXT],
  ['text', 'surface-muted', TEXT],
  ['text-muted', 'background', TEXT],
  ['text-muted', 'surface', TEXT],
  ['text-muted', 'surface-muted', TEXT],
  // A tooltip is inverted: the page colour as its text on a text fill. Its edge against the
  // page and a surface is the text pair above.
  ['background', 'text', TEXT],
  ['primary', 'background', TEXT],
  ['primary', 'surface', TEXT],
  ['primary-text', 'primary', TEXT],
  ['secondary-text', 'secondary', TEXT],
  // A hovered secondary button is filled with `border`.
  ['secondary-text', 'border', TEXT],
  ['danger-text', 'danger', TEXT],
  ['success-text', 'success', TEXT],
  ['warning-text', 'warning', TEXT],
  ['info-text', 'info', TEXT],
  ['border-strong', 'background', NON_TEXT],
  ['border-strong', 'surface', NON_TEXT],
  ['ring', 'background', NON_TEXT],
  ['ring', 'surface', NON_TEXT],
  ['ring', 'surface-muted', NON_TEXT],
  // The navigation of the app layout is surface-muted: the links and controls it holds.
  ['primary', 'surface-muted', TEXT],
  ['border-strong', 'surface-muted', NON_TEXT],
  // The bar that marks its current link: primary on the secondary fill of that link.
  ['primary', 'secondary', NON_TEXT],
  // The focus ring of a link of the navigation on its secondary fill: the current link, a
  // hovered one, and the button of the user while its menu is open.
  ['ring', 'secondary', NON_TEXT],
  // The border of an invalid control and of an error state, and the error text under a
  // field of a form.
  ['danger', 'background', TEXT],
  ['danger', 'surface', TEXT],
  // Information drawn as text on the page: a status (`text-info`). An info toast is filled
  // with info, its text, icon and action in info-text: the pair above.
  ['info', 'background', TEXT],
  ['info', 'surface', TEXT],
  // A coloured toast is filled with its state colour: its edge against the page, and the
  // halo that sets its focus rings apart from the fill. Danger and info are above.
  ['success', 'background', NON_TEXT],
  ['success', 'surface', NON_TEXT],
  ['warning', 'background', NON_TEXT],
  ['warning', 'surface', NON_TEXT],
  // A selected row of a table is filled with border: its text and secondary text, and the
  // checked box and the focus ring of the controls it holds. A hovered row is
  // surface-muted: above.
  ['text', 'border', TEXT],
  ['text-muted', 'border', TEXT],
  ['primary', 'border', NON_TEXT],
  ['ring', 'border', NON_TEXT],
]

/*
 * In the dark theme an input, a select and an outlined button are filled
 * with `bg-input/NN`: NN% of border-strong over the ground they sit on, more when
 * hovered. The placeholder (text-muted) and the value or label (text) are drawn on that
 * fill. Every alpha an atom gives it, at rest or in a state, is read from the atoms.
 */
const ATOMS = new URL('../atoms/', import.meta.url)

const INPUT_FILL = /(?<![\w-])dark:(?:[^\s'"`:]+:)*bg-input\/(\d+)/g

const INPUT_FILL_ALPHAS = [
  ...new Set(
    readdirSync(ATOMS, { recursive: true, encoding: 'utf8' })
      .filter((path) => /\.tsx?$/.test(path) && !/\.(test|stories)\.tsx?$/.test(path))
      .flatMap((path) => [...readFileSync(new URL(path, ATOMS), 'utf8').matchAll(INPUT_FILL)])
      .map(([, percent = '']) => Number(percent)),
  ),
].toSorted((a, b) => a - b)

/** [foreground, ground under the fill, minimum ratio], in the dark theme. */
const DARK_INPUT_PAIRS: [string, string, number][] = [
  ['text-muted', 'background', TEXT],
  ['text-muted', 'surface', TEXT],
  ['text', 'background', TEXT],
  ['text', 'surface', TEXT],
  // The focus ring drawn on the fill: that of the input of a group, and of its button.
  ['ring', 'background', NON_TEXT],
  ['ring', 'surface', NON_TEXT],
]

/*
 * A hovered primary or destructive button is filled with `bg-primary/90` or
 * `bg-destructive/90`: 90% of its colour over the ground it sits on. Its label stays
 * primary-text or danger-text.
 */
const HOVER_FILL_ALPHA = 0.9

/** [foreground, fill, ground under the fill, minimum ratio], in every theme. */
const HOVER_PAIRS: [string, string, string, number][] = [
  ['primary-text', 'primary', 'background', TEXT],
  ['primary-text', 'primary', 'surface', TEXT],
  ['danger-text', 'danger', 'background', TEXT],
  ['danger-text', 'danger', 'surface', TEXT],
]

/** The colours a theme declares, the light ones under the dark ones. */
function colours(theme: Theme): Map<string, string> {
  const blocks = [...TOKENS.matchAll(/([^{}]+)\{([^}]*)\}/g)]
  const values = new Map<string, string>()
  for (const [, selector, body] of blocks) {
    if (!selector || !body) continue
    const applies =
      selector.includes(`[data-theme='${theme}']`) ||
      (theme !== 'light' && selector.includes(`[data-theme='light']`))
    if (!applies) continue
    const own = selector.includes(`[data-theme='${theme}']`)
    for (const [, name, value] of body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\s*;/gi)) {
      if (name && value && (own || !values.has(name))) values.set(name, value)
    }
  }
  return values
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  const [red = 0, green = 0, blue = 0] = channels
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

/** `top` at `alpha` over the opaque `under`, blended per channel as the browser does. */
function blend(top: string, alpha: number, under: string): string {
  const channels = [1, 3, 5].map((start) => {
    const above = Number.parseInt(top.slice(start, start + 2), 16)
    const below = Number.parseInt(under.slice(start, start + 2), 16)

    return Math.round(alpha * above + (1 - alpha) * below)
  })

  return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`
}

function contrast(foreground: string, background: string): number {
  const [light, dark] = [luminance(foreground), luminance(background)].toSorted((a, b) => b - a)
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05)
}

describe.each(THEMES)('the %s theme', (theme) => {
  const values = colours(theme)

  test.each(PAIRS)('%s on %s reaches %s:1', (foreground, background, minimum) => {
    const fg = values.get(foreground)
    const bg = values.get(background)
    expect(fg, `--${foreground} in ${theme}`).toBeDefined()
    expect(bg, `--${background} in ${theme}`).toBeDefined()
    const ratio = contrast(fg ?? '', bg ?? '')
    console.info(`${theme}\t${foreground} on ${background}\t${ratio.toFixed(2)}:1`)
    expect(ratio).toBeGreaterThanOrEqual(minimum)
  })
})

test('the atoms fill a dark control with bg-input', () => {
  expect(INPUT_FILL_ALPHAS.length).toBeGreaterThan(0)
})

describe.each(INPUT_FILL_ALPHAS)('the dark theme, a control filled with bg-input/%s', (percent) => {
  const values = colours('dark')

  test.each(DARK_INPUT_PAIRS)(
    '%s on the fill over %s reaches %s:1',
    (foreground, ground, minimum) => {
      const fg = values.get(foreground)
      const fill = values.get('border-strong')
      const under = values.get(ground)
      expect(fg, `--${foreground} in dark`).toBeDefined()
      expect(fill, '--border-strong in dark').toBeDefined()
      expect(under, `--${ground} in dark`).toBeDefined()
      const ratio = contrast(fg ?? '', blend(fill ?? '', percent / 100, under ?? ''))
      console.info(`dark\t${foreground} on input/${percent} over ${ground}\t${ratio.toFixed(2)}:1`)
      expect(ratio).toBeGreaterThanOrEqual(minimum)
    },
  )
})

describe.each(THEMES)('the %s theme, hovered', (theme) => {
  const values = colours(theme)

  test.each(HOVER_PAIRS)(
    '%s on %s at 90%% over %s reaches %s:1',
    (foreground, fill, ground, minimum) => {
      const fg = values.get(foreground)
      const top = values.get(fill)
      const under = values.get(ground)
      expect(fg, `--${foreground} in ${theme}`).toBeDefined()
      expect(top, `--${fill} in ${theme}`).toBeDefined()
      expect(under, `--${ground} in ${theme}`).toBeDefined()
      const ratio = contrast(fg ?? '', blend(top ?? '', HOVER_FILL_ALPHA, under ?? ''))
      console.info(`${theme}\t${foreground} on ${fill} 90% over ${ground}\t${ratio.toFixed(2)}:1`)
      expect(ratio).toBeGreaterThanOrEqual(minimum)
    },
  )
})

/*
 * A checked choice card (`FieldLabel` around a `Field`, `atoms/field/field.tsx`) is filled with
 * `bg-primary/NN` over the ground it sits on: 5% in light, 10% in dark, half that when it is
 * disabled. Its title (text), its description (text-muted) and the border of its unchecked
 * control (border-strong) are drawn on that fill. Every alpha is read from the atom.
 */
const FIELD = new URL('../atoms/field/field.tsx', import.meta.url)

const CARD_FILL = /(?<![\w-])(dark:)?has-[^\s'"`]*:bg-primary\/([\d.]+)/g

const CARD_FILL_ALPHAS = [...readFileSync(FIELD, 'utf8').matchAll(CARD_FILL)].map(
  ([, dark, percent = '']) => ({ theme: dark ? 'dark' : 'light', percent: Number(percent) }),
) satisfies { theme: Theme; percent: number }[]

/** [foreground, ground under the fill, minimum ratio], in the theme of the fill. */
const CARD_PAIRS: [string, string, number][] = [
  ['text', 'background', TEXT],
  ['text', 'surface', TEXT],
  ['text-muted', 'background', TEXT],
  ['text-muted', 'surface', TEXT],
  ['border-strong', 'background', NON_TEXT],
  ['border-strong', 'surface', NON_TEXT],
]

test('the atoms fill a checked choice card with bg-primary, in each theme', () => {
  expect(CARD_FILL_ALPHAS.map(({ theme, percent }) => `${theme} ${percent}`).toSorted()).toEqual([
    'dark 10',
    'dark 5',
    'light 2.5',
    'light 5',
  ])
})

describe.each(CARD_FILL_ALPHAS)(
  'the $theme theme, a choice card filled with bg-primary/$percent',
  ({ theme, percent }) => {
    const values = colours(theme)

    test.each(CARD_PAIRS)('%s on the fill over %s reaches %s:1', (foreground, ground, minimum) => {
      const fg = values.get(foreground)
      const fill = values.get('primary')
      const under = values.get(ground)
      expect(fg, `--${foreground} in ${theme}`).toBeDefined()
      expect(fill, `--primary in ${theme}`).toBeDefined()
      expect(under, `--${ground} in ${theme}`).toBeDefined()
      const ratio = contrast(fg ?? '', blend(fill ?? '', percent / 100, under ?? ''))
      console.info(
        `${theme}\t${foreground} on primary/${percent} over ${ground}\t${ratio.toFixed(2)}:1`,
      )
      expect(ratio).toBeGreaterThanOrEqual(minimum)
    })
  },
)

/*
 * The ratios above hold only for the tokens they name, drawn opaque. Every focus
 * indicator of the components and of the web app is drawn with those tokens: a ring or
 * an outline in `ring` (or `destructive` on an invalid control), a focused option on
 * `primary`. Any other colour, or an alpha, could blend below 3:1.
 */
const SOURCES = [
  new URL('../', import.meta.url),
  new URL('../../../../apps/web/src/', import.meta.url),
]

const RING = /(?<![\w-])(?:[\w-]+:|\[[^\]]*\]:)*(ring|outline)-([^\s'"`;!]+)/g
// `ring-focus`: the width of the tokens. `ring-w`: the group of tailwind-merge that `cn`
// extends with it, not a utility.
const RING_ALLOWED =
  /^(\d+(\.\d+)?|focus|w|inset|offset-\d+|offset-background|ring|destructive|none|hidden)$/
// A chain of variants holding a focus or highlight state, named groups and arbitrary
// variants included: `focus:`, `dark:focus:`, `group-focus/tabs:`, `focus-within:`,
// `data-[state=open]:focus:`, `has-[:focus-visible]:`, `data-highlighted:`, `[&:focus]:`.
// What it colours on focus (fill, border, shadow, inset ring) must be a tested token.
const VARIANTS = String.raw`(?:[\w-]+(?:\/[\w-]+)?:|[\w-]*\[[^\]]*\](?:\/[\w-]+)?:|\*:)*`
const FOCUS = String.raw`(?:[\w-]*focus[\w-]*(?:\/[\w-]+)?|has-\[[^\]]*focus[^\]]*\]|data-\[?highlighted\]?|\[&:focus[^\]]*\])`
const FOCUS_BACKGROUND = new RegExp(
  String.raw`(?:^|\s|['"\x60])${VARIANTS}${FOCUS}:${VARIANTS}!?(?:bg|border|shadow|inset-ring)-([^\s'"\x60;!]+)`,
  'g',
)
// A focused element may fill with primary, or draw its border in ring or destructive.
const FOCUS_BACKGROUND_ALLOWED = /^(primary|ring|destructive)$/

test('every focus indicator is drawn with a tested token, opaque', () => {
  const lines = SOURCES.flatMap((root) =>
    readdirSync(root, { recursive: true, encoding: 'utf8' })
      .filter((path) => /\.(tsx?|css)$/.test(path) && !/\.(test|stories)\.tsx?$/.test(path))
      .flatMap((path) =>
        readFileSync(new URL(path, root), 'utf8')
          .split('\n')
          .map((line, index) => ({ where: `${path}:${index + 1}`, line })),
      ),
  )
  const refused = lines.flatMap(({ where, line }) => [
    ...[...line.matchAll(RING)]
      .filter(([, , value = '']) => !RING_ALLOWED.test(value))
      .map(([match]) => `${where} ${match}`),
    ...[...line.matchAll(FOCUS_BACKGROUND)]
      .filter(([, value = '']) => !FOCUS_BACKGROUND_ALLOWED.test(value))
      .map(([match]) => `${where} ${match.trim()}`),
  ])
  expect(refused).toEqual([])
})
