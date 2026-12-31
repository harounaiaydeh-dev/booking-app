import { addDays, dayOfMonth, fullDate, startOfWeek, today, weekday } from '../format'

/** The week around the chosen day, and buttons to go further. */
export function DayNavigator({ date, onChange }: { date: string; onChange: (date: string) => void }) {
  const monday = startOfWeek(date)
  const week = Array.from({ length: 7 }, (_, index) => addDays(monday, index))

  return (
    <>
      <div className="week" role="group" aria-label="This week">
        {week.map((day) => (
          <button
            key={day}
            type="button"
            className={day === today() ? 'today' : undefined}
            aria-pressed={day === date}
            aria-label={day === today() ? `${fullDate(day)}, today` : fullDate(day)}
            onClick={() => onChange(day)}
          >
            {weekday(day, 'short')} <b>{dayOfMonth(day)}</b>
          </button>
        ))}
      </div>
      <div className="day-buttons">
        <button type="button" onClick={() => onChange(addDays(date, -1))}>
          Previous day
        </button>
        <button type="button" onClick={() => onChange(today())}>
          Today
        </button>
        <button type="button" onClick={() => onChange(addDays(date, 1))}>
          Next day
        </button>
        <input
          type="date"
          aria-label="Date"
          max="9999-12-30"
          value={date}
          onChange={(event) => event.target.value && event.target.validity.valid && onChange(event.target.value)}
        />
      </div>
    </>
  )
}
