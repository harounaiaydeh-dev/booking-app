import { addDays, fullDate, time, weekday } from '../format'
import { Choice } from './Choice'

interface TimePickerProps {
  date: string
  times: string[]
  chosen: string | undefined
  onChoose: (startsAt: string) => void
  onChooseDate: (date: string) => void
}

export function TimePicker({ date, times, chosen, onChoose, onChooseDate }: TimePickerProps) {
  if (times.length === 0) {
    const nextDay = addDays(date, 1)
    return (
      <div className="no-times">
        <p>
          <b>No open times on {fullDate(date)}.</b>
        </p>
        <button type="button" className="tile" onClick={() => onChooseDate(nextDay)}>
          Show {weekday(nextDay)}
        </button>
      </div>
    )
  }
  return (
    <>
      <div className="tiles times" role="group" aria-label="Time">
        {times.map((startsAt) => (
          <Choice
            key={startsAt}
            group="time"
            value={startsAt}
            chosen={startsAt === chosen}
            onChoose={() => onChoose(startsAt)}
            className="tile"
          >
            {time(startsAt)}
          </Choice>
        ))}
      </div>
      <p className="quiet">All times are Toronto time.</p>
    </>
  )
}
