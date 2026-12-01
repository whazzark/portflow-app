import { act, renderHook } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import { useIsMobile } from '@portflow/design-system/lib/hooks/use-is-mobile'
import { stubWindowWidth } from '@portflow/design-system/test/match-media'

afterEach(() => {
  vi.unstubAllGlobals()
})

test('a window narrower than 768px is a phone', () => {
  stubWindowWidth(390)

  expect(renderHook(() => useIsMobile()).result.current).toBe(true)
})

test('a window 768px wide or more is not a phone', () => {
  stubWindowWidth(768)

  expect(renderHook(() => useIsMobile()).result.current).toBe(false)
})

test('the answer follows the window when it is resized', () => {
  const window = stubWindowWidth(1280)
  const { result } = renderHook(() => useIsMobile())

  act(() => window.resizeTo(390))

  expect(result.current).toBe(true)
})
