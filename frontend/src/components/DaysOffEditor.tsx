import { useState, type FormEvent } from 'react'
import { addDayOff, removeDayOff } from '../api/detailerApi'
import { fullDate, plural, today } from '../format'
import { useSaving } from '../useSaving'
import { SaveResult } from './SaveResult'

export function DaysOffEditor({ saved }: { saved: string[] }) {
  const [daysOff, setDaysOff] = useState(() => saved.filter((date) => date >= today()))
  const [newDate, setNewDate] = useState('')
  const [stillBooked, setStillBooked] = useState<{ date: string; jobs: number }>()
  const { saving, save } = useSaving()
  const busy = saving.state === 'saving'

  function add(event: FormEvent) {
    event.preventDefault()
    setStillBooked(undefined)
    void save(async () => {
      const jobs = await addDayOff(newDate)
      setDaysOff([...new Set([...daysOff, newDate])].sort())
      setStillBooked(jobs > 0 ? { date: newDate, jobs } : undefined)
      setNewDate('')
    })
  }

  function remove(date: string) {
    setStillBooked(undefined)
    void save(async () => {
      await removeDayOff(date)
      setDaysOff(daysOff.filter((dayOff) => dayOff !== date))
    })
  }

  return (
    <form className="card" aria-labelledby="days-off-title" onSubmit={add}>
      <h2 id="days-off-title">Days off</h2>
      {daysOff.length === 0 && <p className="quiet">No days off planned.</p>}
      <ul className="days-off">
        {daysOff.map((date) => (
          <li key={date}>
            {fullDate(date)} {date.slice(0, 4)}
            <button
              type="button"
              className="text-button"
              aria-label={`Remove ${fullDate(date)}`}
              disabled={busy}
              onClick={() => remove(date)}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      {stillBooked && (
        <p className="notice" role="alert">
          <b>
            {fullDate(stillBooked.date)} is now a day off, but {plural(stillBooked.jobs, 'job')}{' '}
            {stillBooked.jobs === 1 ? 'is' : 'are'} already booked.
          </b>{' '}
          {stillBooked.jobs === 1 ? 'It stays' : 'They stay'} on your schedule. Call the customer if you need to change
          the plan.
        </p>
      )}
      <div className="field">
        <label htmlFor="new-day-off">New day off</label>
        <input
          id="new-day-off"
          type="date"
          required
          min={today()}
          value={newDate}
          onChange={(event) => setNewDate(event.target.value)}
        />
      </div>
      <div className="save">
        <button type="submit" className="button" disabled={busy}>
          Add day off
        </button>
        <SaveResult saving={saving} />
      </div>
    </form>
  )
}
