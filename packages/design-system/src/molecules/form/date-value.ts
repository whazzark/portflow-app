/*
 * The value of a date field: the day the user chose, written `YYYY-MM-DD` as an input of a
 * date gives it, with no time and no time zone; the empty string while none is. How it
 * becomes what the API expects is for the mapper of the screen to decide (ADR 0021).
 */

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/

/** The day of a value, at midnight in the time zone of the browser, if it is a valid day. */
export function dateOfValue(value: string): Date | undefined {
  const match = DAY.exec(value)
  if (match === null) {
    return undefined
  }

  const [, year, month, day] = match.map(Number)
  const date = new Date(year ?? 0, (month ?? 0) - 1, day ?? 0)
  if (date.getFullYear() !== year || date.getMonth() !== (month ?? 0) - 1) {
    return undefined
  }

  return date
}

/** The value of a day of the calendar: its year, month and day, as the browser reads them. */
export function valueOfDate(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// The language of the calendar (react-day-picker names its days in American English).
const DATE_FORMAT = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })

/** A day as the button of a date field shows it: `Dec 9, 2026`. */
export function formatDate(date: Date): string {
  return DATE_FORMAT.format(date)
}
