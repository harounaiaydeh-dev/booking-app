import { useState } from 'react'
import { addDays, dayOfMonth, month, today, weekday } from '../format'
import { Choice } from './Choice'

const DAYS_SHOWN = 9
/** The backend offers no times after this many days. */
const DAYS_AHEAD = 365

interface DayPickerProps {
  chosen: string
  onChoose: (date: string) => void
}

export function DayPicker({ chosen, onChoose }: DayPickerProps) {
  const [choosingLater, setChoosingLater] = useState(false)
  const firstDay = today()
  const days = Array.from({ length: DAYS_SHOWN }, (_, index) => addDays(firstDay, index))

  return (
    <>
      <div className="days" role="group" aria-label="Day">
        {days.map((date) => (
          <Choice
            key={date}
            group="day"
            value={date}
            chosen={date === chosen}
            onChoose={() => onChoose(date)}
            className="day"
          >
            {weekday(date, 'short')} <b>{dayOfMonth(date)}</b> {month(date, 'short')}
          </Choice>
        ))}
      </div>
      {choosingLater ? (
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
      ) : (
        <button type="button" className="text-button" onClick={() => setChoosingLater(true)}>
          Pick a later date
        </button>
      )}
    </>
  )
}
