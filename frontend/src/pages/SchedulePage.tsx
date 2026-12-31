import { Fragment, useState } from 'react'
import { listJobs, type Job } from '../api/detailerApi'
import { Photo } from '../car/Photo'
import { SIDE_CLEAN, STRIP } from '../car/pictures'
import { WipedCar } from '../car/WipedCar'
import { DayNavigator } from '../components/DayNavigator'
import { JobStop } from '../components/JobStop'
import { PageTitle } from '../components/PageTitle'
import { TryAgain } from '../components/TryAgain'
import { TwoPanels } from '../components/TwoPanels'
import { cssVariables } from '../cssVariables'
import { dayOfMonth, duration, minutesOf, month, plural, price, time, today, weekday } from '../format'
import { useLoaded } from '../useLoaded'
import './SchedulePage.css'

export function SchedulePage() {
  const [date, setDate] = useState(today)
  const [completedHere, setCompletedHere] = useState<number[]>([])
  const loaded = useLoaded(date, async (signal) => ({ date, jobs: await listJobs(date, signal) }))
  // The heading changes together with the jobs, so it never stands above those of another day.
  const shownDate = loaded.state === 'ready' ? loaded.value.date : date

  const jobs = (loaded.state === 'ready' ? loaded.value.jobs : []).map((job): Job =>
    completedHere.includes(job.id) ? { ...job, status: 'COMPLETED' } : job,
  )
  const stops = jobs.filter(isOn)
  const nothingBooked = loaded.state === 'ready' && jobs.length === 0
  const minutesPlanned = stops.reduce((sum, job) => sum + minutesOf(job.endsAt) - minutesOf(job.startsAt), 0)

  const yellow = (
    <>
      <div className="intro">
        {/* The buttons below keep the focus, so the detailer can step through several days. */}
        <PageTitle tab="Schedule" focus={false}>
          {`${weekday(shownDate)}\n${dayOfMonth(shownDate)} ${month(shownDate)}`}
        </PageTitle>
        <p className="lead" role="status">
          {loaded.state === 'loading' && <span className="loading">Loading the day…</span>}
          {loaded.state === 'ready' && summaryOf(stops)}
        </p>
        <DayNavigator date={date} onChange={setDate} />
      </div>
      {stops.length > 0 && <Progress stops={stops} />}
    </>
  )

  const look = [
    'schedule-page',
    nothingBooked && 'empty',
    loaded.state === 'ready' && loaded.refreshing && 'refreshing-day',
  ]
  return (
    <TwoPanels className={look.filter(Boolean).join(' ')} yellow={yellow}>
      {nothingBooked ? (
        <Photo picture={SIDE_CLEAN} alt="The Audi, clean and parked" />
      ) : (
        <section
          className={minutesPlanned > 180 ? 'black-panel' : 'black-panel quiet'}
          aria-label="Jobs"
          style={cssVariables({ '--minute': heightOfAMinute(jobs) })}
        >
          {loaded.state === 'failed' && <TryAgain what="the day" onRetry={loaded.reload} />}
          <Route
            jobs={jobs}
            onCompleted={(id) => setCompletedHere([...completedHere, id])}
            onChangedElsewhere={loaded.reload}
          />
        </section>
      )}
    </TwoPanels>
  )
}

interface RouteProps {
  jobs: Job[]
  onCompleted: (id: number) => void
  onChangedElsewhere: () => void
}

function Route({ jobs, onCompleted, onChangedElsewhere }: RouteProps) {
  const lastStop = jobs.findLast(isOn)
  return (
    <ol>
      {jobs.map((job) => (
        <Fragment key={job.id}>
          <JobStop job={job} onCompleted={() => onCompleted(job.id)} onChangedElsewhere={onChangedElsewhere} />
          {isOn(job) && job !== lastStop && (
            <li className="drive" style={cssVariables({ '--minutes': job.travelMinutes })}>
              <span>{duration(job.travelMinutes)} to drive</span>
            </li>
          )}
        </Fragment>
      ))}
    </ol>
  )
}

/** The car gets cleaner with every job that is done. */
function Progress({ stops }: { stops: Job[] }) {
  const completed = stops.filter((job) => job.status === 'COMPLETED').length
  return (
    <div className="strip">
      <p>
        {completed} of {plural(stops.length, 'job')} completed
      </p>
      <WipedCar car={STRIP} cleaned={(completed / stops.length) * 100} />
    </div>
  )
}

function summaryOf(stops: Job[]): string {
  const [first] = stops
  if (!first) {
    return 'No jobs booked.'
  }
  const total = stops.reduce((sum, job) => sum + job.priceCents, 0)
  return `${plural(stops.length, 'job')}, ${price(total)}. First\u00a0stop at ${time(first.startsAt)}.`
}

/**
 * Jobs are drawn to scale, so a long job looks long. The scale lets the whole day fit on the screen when it can, but
 * never makes a job too low for its text, which “--lowest” in the stylesheet decides.
 */
function heightOfAMinute(jobs: Job[]): string {
  const stops = jobs.filter(isOn)
  const [first, last] = [stops[0], stops.at(-1)]
  const minutes = first && last ? minutesOf(last.endsAt) - minutesOf(first.startsAt) : 0
  const header = 126 + (jobs.length - stops.length) * 64
  return `clamp(var(--lowest), calc((100svh - ${header}px) / ${Math.max(minutes, 200)}), 2.8px)`
}

function isOn(job: Job): boolean {
  return job.status !== 'CANCELLED'
}
