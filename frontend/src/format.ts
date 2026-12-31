/** Dates are “2027-05-03” and moments are “2027-05-03T09:00:00-04:00”, the same as in the API. */

const TORONTO = 'America/Toronto'

export function today(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TORONTO }).format(new Date())
}

export function addDays(date: string, days: number): string {
  const moved = new Date(date)
  moved.setUTCDate(moved.getUTCDate() + days)
  return moved.toISOString().slice(0, 10)
}

/** The Monday of the week that a date is in. */
export function startOfWeek(date: string): string {
  const daysSinceMonday = (new Date(date).getUTCDay() + 6) % 7
  return addDays(date, -daysSinceMonday)
}

/** The Toronto date of a moment. The API always answers in Toronto time, so the date is already written in it. */
export function dateOf(moment: string): string {
  return moment.slice(0, 10)
}

export function weekday(date: string, style: 'long' | 'short' = 'long'): string {
  return datePart(date, { weekday: style })
}

export function dayOfMonth(date: string): string {
  return datePart(date, { day: 'numeric' })
}

export function month(date: string, style: 'long' | 'short' = 'long'): string {
  return datePart(date, { month: style })
}

/** “Monday 3 May” */
export function fullDate(date: string): string {
  return `${weekday(date)} ${dayOfMonth(date)} ${month(date)}`
}

/** “MON 3”, short enough for the car’s number plate */
export function plateDate(date: string): string {
  return `${weekday(date, 'short')} ${dayOfMonth(date)}`.toUpperCase()
}

/** “9:00 am” */
export function time(moment: string): string {
  return clock(minutesOf(moment))
}

/** “9:00 am”, for a number of minutes after midnight. The space keeps the time on one line. */
export function clock(minutes: number): string {
  return `${Math.floor(minutes / 60) % 12 || 12}:${String(minutes % 60).padStart(2, '0')}\u00a0${minutes < 720 ? 'am' : 'pm'}`
}

/** How long after midnight a moment is, in minutes. */
export function minutesOf(moment: string): number {
  const [hour = 0, minute = 0] = moment.slice(11, 16).split(':').map(Number)
  return hour * 60 + minute
}

/** “$80”, “$1,250”, or “$79.50” when there are cents */
export function price(cents: number): string {
  const digits = cents % 100 === 0 ? 0 : 2
  return `$${(cents / 100).toLocaleString('en-CA', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`
}

/** “3 hours 30 minutes” */
export function duration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const parts = [
    { count: hours, unit: 'hour' },
    { count: minutes % 60, unit: 'minute' },
  ]
  return parts
    .filter(({ count }) => count > 0)
    .map(({ count, unit }) => plural(count, unit))
    .join(' ')
}

export function endOf(startsAt: string, minutes: number): string {
  // Moving the clock reading directly is safe: working hours never cross midnight or a clock change.
  const end = minutesOf(startsAt) + minutes
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${startsAt.slice(0, 11)}${pad(Math.floor(end / 60))}:${pad(end % 60)}${startsAt.slice(16)}`
}

/** “1 job” or “3 jobs” */
export function plural(count: number, unit: string): string {
  return `${count} ${unit}${count === 1 ? '' : 's'}`
}

/** Some browsers shorten to “Wed.” and others to “Wed”. */
function datePart(date: string, part: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en-CA', { ...part, timeZone: 'UTC' }).format(new Date(date)).replace('.', '')
}
