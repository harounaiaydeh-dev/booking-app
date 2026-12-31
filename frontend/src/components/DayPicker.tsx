import { useState } from 'react'
import { addDays, dayOfMonth, month, today, weekday } from '../format'
import { Choice } from './Choice'

const DAYS_SHOWN = 7
/** The backend offers no times after this many days. */
const DAYS_AHEAD = 365

interface DayPickerProps {
  chosen: string
  onChoose: (date: string) => void
}

export function DayPicker({ chosen, onChoose }: DayPickerProps) {
  const firstDay = today()
  const days = Array.from({ length: DAYS_SHOWN }, (_, index) => addDays(firstDay, index))
  const [choosingLater, setChoosingLater] = useState(!days.includes(chosen))

  return (
    <>
      <div className="tiles" role="group" aria-label="Day">
        {days.map((date) => (
          <Choice
            key={date}
            group="day"
            value={date}
            chosen={date === chosen}
            onChoose={() => onChoose(date)}
            className="tile"
          >
            {weekday(date, 'short')} <b>{dayOfMonth(date)}</b>
            <span className="hidden"> {month(date)}</span>
          </Choice>
        ))}
        <button
          type="button"
          className="tile"
          aria-label="Pick a later date"
          aria-expanded={choosingLater}
          onClick={() => setChoosingLater(!choosingLater)}
        >
          Later <b aria-hidden="true">…</b>
        </button>
      </div>
      {choosingLater && (
        <label className="later">
          Date
          <input
            type="date"
            autoFocus
            min={firstDay}
            max={addDays(firstDay, DAYS_AHEAD)}
            value={chosen}
            onChange={(event) => event.target.value && onChoose(event.target.value)}
          />
        </label>
      )}
    </>
  )
}
