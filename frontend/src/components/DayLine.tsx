import { cssVariables } from '../cssVariables'
import { clock, minutesOf } from '../format'

/** The same as the backend’s setting for the travel time after each job. */
const TRAVEL_MINUTES = 30

interface DayLineProps {
  /** Empty while they are loading, too. */
  times: string[]
  chosen: string | undefined
  /** How long the chosen service takes. */
  minutes: number
  nothingOpen: boolean
  onChoose: (startsAt: string) => void
}

/** Draws the day as one line, with the chosen job and the drive after it. */
export function DayLine({ times, chosen, nothingOpen, minutes, onChoose }: DayLineProps) {
  const starts = times.map(minutesOf)
  const blocked = minutes + TRAVEL_MINUTES
  const opens = Math.floor((starts[0] ?? 0) / 60) * 60
  const closes = (starts.at(-1) ?? 0) + blocked

  /** Where something is on the line, as percentages of its length. */
  function place(from: number, to: number) {
    const share = (length: number) => (length / (closes - opens)) * 100
    return cssVariables({ '--start': `${share(from - opens)}%`, '--size': `${share(to - from)}%` })
  }

  const hours = Array.from({ length: Math.floor((closes - opens) / 60) + 1 }, (_, hour) => opens + hour * 60)

  return (
    <section className="day-line">
      <div>
        <h2>We drive, you stay home</h2>
        <p>Every job keeps {TRAVEL_MINUTES} minutes free after it, so we’re on time for the next customer.</p>
      </div>
      {/* The same choices as above, only drawn, so screen readers and the Tab key can skip them. */}
      {nothingOpen ? (
        <p className="nothing" aria-hidden="true">
          No open times on this day
        </p>
      ) : (
        <div className="line" aria-hidden="true">
          {chosen && (
            <>
              {hours.map((hour) => (
                <div key={hour} className="hour" style={place(hour, hour)}>
                  <span>{clock(hour).replace(':00', '')}</span>
                </div>
              ))}
              {bookedStretches(starts, blocked).map(([from, to]) => (
                <div key={from} className="booked" style={place(from, to)}>
                  Booked
                </div>
              ))}
              {times.map((startsAt) => (
                <button
                  key={startsAt}
                  type="button"
                  tabIndex={-1}
                  className="open-time"
                  style={place(minutesOf(startsAt), minutesOf(startsAt) + 30)}
                  onClick={() => onChoose(startsAt)}
                />
              ))}
              <div className="job" style={place(minutesOf(chosen), minutesOf(chosen) + blocked)}>
                <span style={{ flexGrow: minutes }}>{clock(minutesOf(chosen))}</span>
                <i style={{ flexGrow: TRAVEL_MINUTES }}>Drive</i>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  )
}

/**
 * The API lists only the open times, not what fills the rest. Jobs can start every half hour, so a longer step between
 * two open times means that something is booked: from the end of the earlier job’s drive until the later start.
 */
function bookedStretches(starts: number[], blocked: number): [from: number, to: number][] {
  return starts.flatMap((start, index): [number, number][] => {
    const next = starts[index + 1]
    return next !== undefined && next - start > 30 ? [[start + blocked, next]] : []
  })
}
