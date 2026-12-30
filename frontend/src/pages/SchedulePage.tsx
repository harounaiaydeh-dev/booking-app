import { Fragment, useState } from 'react'
import { listJobs, type Job } from '../api/detailerApi'
import { JobStop } from '../components/JobStop'
import { PageTitle } from '../components/PageTitle'
import { TryAgain } from '../components/TryAgain'
import { addDays, duration, fullDate, plural, price, time, today } from '../format'
import { useLoaded } from '../useLoaded'

export function SchedulePage() {
  const [date, setDate] = useState(today)
  const jobs = useLoaded(date, (signal) => listJobs(date, signal))

  return (
    <>
      {/* The buttons below keep the focus, so the detailer can step through several days. */}
      <PageTitle focus={false}>{fullDate(date)}</PageTitle>
      <p className="lead" role="status">
        {jobs.state === 'ready' ? summary(jobs.value) : jobs.state === 'loading' && 'Loading the day…'}
      </p>
      <div className="day-buttons">
        <button type="button" className="button" onClick={() => setDate(addDays(date, -1))}>
          Previous day
        </button>
        <button type="button" className="button" onClick={() => setDate(today())}>
          Today
        </button>
        <button type="button" className="button" onClick={() => setDate(addDays(date, 1))}>
          Next day
        </button>
        <input
          type="date"
          aria-label="Date"
          max="9999-12-30"
          value={date}
          onChange={(event) => event.target.value && event.target.validity.valid && setDate(event.target.value)}
        />
      </div>
      {jobs.state === 'failed' && <TryAgain what="the day" onRetry={jobs.reload} />}
      {jobs.state === 'ready' && jobs.value.length > 0 && <Route jobs={jobs.value} onChanged={jobs.reload} />}
    </>
  )
}

function Route({ jobs, onChanged }: { jobs: Job[]; onChanged: () => void }) {
  const lastStop = jobs.findLast(isOn)
  return (
    <ol className="stops">
      {jobs.map((job) => (
        <Fragment key={job.id}>
          <JobStop job={job} onChanged={onChanged} />
          {isOn(job) && job !== lastStop && <li className="drive">{duration(job.travelMinutes)} to drive</li>}
        </Fragment>
      ))}
    </ol>
  )
}

function summary(jobs: Job[]): string {
  const stops = jobs.filter(isOn)
  const [first] = stops
  if (!first) {
    return 'No jobs booked.'
  }
  const total = stops.reduce((sum, job) => sum + job.priceCents, 0)
  return `${plural(stops.length, 'job')}, ${price(total)}. First stop at ${time(first.startsAt)}.`
}

function isOn(job: Job): boolean {
  return job.status !== 'CANCELLED'
}
