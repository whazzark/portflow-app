import { describe, expect, test } from 'vitest'

import { resolveShadow } from './shadows.ts'

// covers issue #168: Claude Design drops a shadow whose value holds `var()`.
describe('resolveShadow', () => {
  const light = new Map([['shadow-color', 'rgb(0 0 0 / 0.1)']])
  const dark = new Map([['shadow-color', 'rgb(0 0 0 / 0.5)']])

  test('writes the colour of the theme in place of its variable', () => {
    const value = '0 4px 6px -1px var(--shadow-color), 0 2px 4px -2px var(--shadow-color)'

    expect(resolveShadow(value, light)).toBe(
      '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    )
    expect(resolveShadow(value, dark)).toBe(
      '0 4px 6px -1px rgb(0 0 0 / 0.5), 0 2px 4px -2px rgb(0 0 0 / 0.5)',
    )
  })

  test('mixes the colour with transparent by scaling its alpha', () => {
    const value = '0 1px 2px 0 color-mix(in srgb, var(--shadow-color) 50%, transparent)'

    expect(resolveShadow(value, light)).toBe('0 1px 2px 0 rgb(0 0 0 / 0.05)')
    expect(resolveShadow(value, dark)).toBe('0 1px 2px 0 rgb(0 0 0 / 0.25)')
  })

  test('keeps a shadow with no variable as it is', () => {
    expect(resolveShadow('0 1px 2px 0 rgb(0 0 0 / 0.05)', light)).toBe(
      '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    )
  })

  test('refuses a variable the theme does not set', () => {
    expect(() => resolveShadow('0 1px 2px 0 var(--ink)', light)).toThrow('--ink')
  })

  test('refuses a function Claude Design cannot read once resolved', () => {
    expect(() =>
      resolveShadow('0 1px 2px 0 color-mix(in oklch, var(--shadow-color) 50%, white)', light),
    ).toThrow('color-mix')
  })
})
