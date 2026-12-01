import { expect, test } from 'vitest'

import { dateOfValue, formatDate, valueOfDate } from './date-value'

test('a value is read as the day it names, at midnight in the time zone of the browser', () => {
  expect(dateOfValue('2026-12-09')).toEqual(new Date(2026, 11, 9))
})

test('an empty value, or one that names no day, is no date', () => {
  expect(dateOfValue('')).toBeUndefined()
  expect(dateOfValue('2026-02-30')).toBeUndefined()
  expect(dateOfValue('2026-13-01')).toBeUndefined()
  expect(dateOfValue('9/12/2026')).toBeUndefined()
})

test('a day is written as its value, with no time and no time zone', () => {
  expect(valueOfDate(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05')
})

test('a day is shown in the language of the calendar', () => {
  expect(formatDate(new Date(2026, 11, 9))).toBe('Dec 9, 2026')
})
