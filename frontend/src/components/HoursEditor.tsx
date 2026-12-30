import { useState, type FormEvent } from 'react'
import { saveHours, WEEKDAYS, type Weekday, type WeeklyHours } from '../api/detailerApi'
import { useSaving } from '../useSaving'
import { SaveResult } from './SaveResult'

const USUAL_HOURS = { opensAt: '09:00', closesAt: '17:00' }

export function HoursEditor({ saved }: { saved: WeeklyHours }) {
  const [week, setWeek] = useState(saved)
  const [checked, setChecked] = useState(false)
  const { saving, save, reset } = useSaving()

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
          <div>
            {timeInput('opensAt', 'opens')} to {timeInput('closesAt', 'closes')}
            {problem && (
              <span className="problem" id={`${day}-problem`}>
                {problem}
              </span>
            )}
          </div>
        ) : (
          <span className="quiet">Closed</span>
        )}
      </div>
    )
  }

  return (
    <form className="card" aria-labelledby="hours-title" noValidate onSubmit={submit}>
      <h2 id="hours-title">Working hours</h2>
      {WEEKDAYS.map(row)}
      <div className="save">
        <button type="submit" className="button filled" disabled={saving.state === 'saving'}>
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
