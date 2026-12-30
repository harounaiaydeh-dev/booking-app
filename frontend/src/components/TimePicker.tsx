import { addDays, fullDate, isMorning, time, weekday } from '../format'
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
      <div className="empty">
        <b>No open times on {fullDate(date)}.</b>
        <button type="button" className="text-button" onClick={() => onChooseDate(nextDay)}>
          Show {weekday(nextDay)}
        </button>
      </div>
    )
  }

  const parts = [
    { name: 'Morning', times: times.filter(isMorning) },
    { name: 'Afternoon', times: times.filter((startsAt) => !isMorning(startsAt)) },
  ].filter((part) => part.times.length > 0)

  return (
    <div role="group" aria-label="Time">
      {parts.map((part) => (
        <div key={part.name}>
          <h3>{part.name}</h3>
          <div className="times">
            {part.times.map((startsAt) => (
              <Choice
                key={startsAt}
                group="time"
                value={startsAt}
                chosen={startsAt === chosen}
                onChoose={() => onChoose(startsAt)}
                className="time"
              >
                {time(startsAt)}
              </Choice>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
