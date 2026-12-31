import { useState, type FormEvent } from 'react'
import { saveHours, WEEKDAYS, type Weekday, type WeeklyHours } from '../api/detailerApi'
import { cssVariables } from '../cssVariables'
import { clock } from '../format'
import { useSaving } from '../useSaving'
import { SaveResult } from './SaveResult'

const USUAL_HOURS = { opensAt: '09:00', closesAt: '17:00' }
const MINUTES_IN_A_DAY = 24 * 60

/** The part of the day that the bars show, in minutes after midnight. */
interface Scale {
  from: number
  to: number
}

export function HoursEditor({ saved }: { saved: WeeklyHours }) {
  const [week, setWeek] = useState(saved)
  const [checked, setChecked] = useState(false)
  const { saving, save, reset } = useSaving()
  const scale = scaleFor(week)

  function submit(event: FormEvent) {
    event.preventDefault()
    setChecked(true)
    if (WEEKDAYS.every((day) => !problemWith(week, day))) {
      void save(() => saveHours(week))
    }
  }

  function change(day: Weekday, hours: WeeklyHours[Weekday]) {
    reset()
    setWeek({ ...week, [day]: hours })
  }

  function row(day: Weekday) {
    const name = day.charAt(0) + day.slice(1).toLowerCase()
    const hours = week[day]
    const problem = checked ? problemWith(week, day) : undefined
    const timeInput = (which: 'opensAt' | 'closesAt', label: string) =>
      hours && (
        <input
          type="time"
          aria-label={`${name} ${label}`}
          aria-invalid={!!problem}
          aria-describedby={problem ? `${day}-problem` : undefined}
          value={hours[which].slice(0, 5)}
          onChange={(event) => change(day, { ...hours, [which]: event.target.value })}
        />
      )
    return (
      <div key={day} className="weekday">
        <label>
          <input
            type="checkbox"
            checked={!!hours}
            onChange={(event) => change(day, event.target.checked ? (saved[day] ?? USUAL_HOURS) : undefined)}
          />
          {name}
        </label>
        {hours ? (
          <div className="times">
            {timeInput('opensAt', 'opens')} to {timeInput('closesAt', 'closes')}
          </div>
        ) : (
          <span className="closed">Closed</span>
        )}
        <div className="day-bar" aria-hidden="true">
          {hours && !problemWith(week, day) && (
            <i style={placeOn(scale, minutes(hours.opensAt), minutes(hours.closesAt))} />
          )}
        </div>
        {problem && (
          <p className="message light" id={`${day}-problem`}>
            {problem}
          </p>
        )}
      </div>
    )
  }

  return (
    <form className="working-hours" aria-labelledby="hours-title" noValidate onSubmit={submit}>
      <div className="hours-header">
        <h2 id="hours-title">Working hours</h2>
        <div className="scale" aria-hidden="true">
          {marksOn(scale).map((mark) => (
            <span key={mark} style={placeOn(scale, mark, mark)}>
              {clock(mark % MINUTES_IN_A_DAY).replace(':00', '')}
            </span>
          ))}
        </div>
      </div>
      {WEEKDAYS.map(row)}
      <div className="save">
        <button disabled={saving.state === 'saving'}>
          Save hours
        </button>
        <SaveResult saving={saving} />
      </div>
    </form>
  )
}

function problemWith(week: WeeklyHours, day: Weekday): string | undefined {
  const hours = week[day]
  if (!hours) {
    return undefined
  }
  if (!hours.opensAt || !hours.closesAt) {
    return 'Enter both times.'
  }
  // “09:00” and “17:00” sort in the same order as the times they stand for.
  return hours.closesAt.slice(0, 5) > hours.opensAt.slice(0, 5)
    ? undefined
    : 'Closing time must be after opening time.'
}

/** From 6 am to 10 pm, or wider when a day opens earlier or closes later. */
function scaleFor(week: WeeklyHours): Scale {
  const hours = Object.values(week)
  const from = Math.min(6 * 60, ...hours.map(({ opensAt }) => minutes(opensAt)))
  const to = Math.max(22 * 60, ...hours.map(({ closesAt }) => minutes(closesAt)))
  return { from: Math.floor(from / 60) * 60, to: Math.ceil(to / 60) * 60 }
}

/** Five marks, each on a whole hour. */
function marksOn({ from, to }: Scale): number[] {
  return [0, 1, 2, 3, 4].map((mark) => Math.round((from + ((to - from) * mark) / 4) / 60) * 60)
}

function placeOn({ from, to }: Scale, start: number, end: number) {
  const share = (length: number) => `${(length / (to - from)) * 100}%`
  return cssVariables({ '--start': share(start - from), '--size': share(end - start) })
}

/** Reads “09:30”. While a time is being typed it can be empty, which counts as noon so that the scale stays put. */
function minutes(time: string): number {
  const [hour = 12, minute = 0] = time ? time.split(':').map(Number) : []
  return hour * 60 + minute
}
