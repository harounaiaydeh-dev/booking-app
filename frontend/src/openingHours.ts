import { WEEKDAYS, type Weekday, type WeeklyHours } from './api/bookingApi'
import { clock } from './format'

/** “Monday” */
export function weekdayName(day: Weekday): string {
  return day.charAt(0) + day.slice(1).toLowerCase()
}

/** Reads “09:30” as minutes after midnight. */
export function minutesOfClock(time: string): number {
  const [hour = 0, minute = 0] = time.split(':').map(Number)
  return hour * 60 + minute
}

/** “Monday to Saturday”, or “Monday, Wednesday to Friday” */
export function openDays(hours: WeeklyHours): string {
  return inWords(WEEKDAYS.filter((day) => hours[day])) || 'Closed for now'
}

/** “Monday to Friday, 9:00 am to 5:00 pm. Saturday, 10:00 am to 2:00 pm.” */
export function openingHours(hours: WeeklyHours): string {
  const daysPerTime = new Map<string, Weekday[]>()
  for (const day of WEEKDAYS) {
    const open = hours[day]
    if (open) {
      const time = `${clock(minutesOfClock(open.opensAt))} to ${clock(minutesOfClock(open.closesAt))}`
      daysPerTime.set(time, [...(daysPerTime.get(time) ?? []), day])
    }
  }
  return [...daysPerTime].map(([time, days]) => `${inWords(days)}, ${time}.`).join(' ') || 'We’re closed for now.'
}

/** Days that follow each other become “first to last”. */
function inWords(days: Weekday[]): string {
  const stretches: Weekday[][] = []
  for (const day of days) {
    const current = stretches.at(-1)
    const before = current?.at(-1)
    if (current && before && WEEKDAYS.indexOf(day) === WEEKDAYS.indexOf(before) + 1) {
      current.push(day)
    } else {
      stretches.push([day])
    }
  }
  return stretches
    .map((stretch) => [...new Set([stretch[0], stretch.at(-1)])].map((day) => day && weekdayName(day)).join(' to '))
    .join(', ')
}
