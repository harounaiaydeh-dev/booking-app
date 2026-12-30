import { useState } from 'react'
import { completeJob, type Job } from '../api/detailerApi'
import { ApiError } from '../api/http'
import { price, time } from '../format'

/** One stop on the day’s route. */
export function JobStop({ job, onChanged }: { job: Job; onChanged: () => void }) {
  const [openedAt] = useState(() => Date.now())
  const [justCompleted, setJustCompleted] = useState(false)
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(false)
  const completed = justCompleted || job.status === 'COMPLETED'

  async function complete() {
    setSending(true)
    setFailed(false)
    try {
      await completeJob(job.id)
      setJustCompleted(true)
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        // It was completed or cancelled elsewhere. Loading the day again shows which.
        onChanged()
      } else {
        setFailed(true)
        setSending(false)
      }
    }
  }

  function progress() {
    if (completed) {
      return (
        // The button that had the focus is gone, so the result takes it.
        <b tabIndex={-1} ref={(result) => (justCompleted ? result?.focus() : undefined)}>
          ✓ Completed
        </b>
      )
    }
    if (Date.parse(job.startsAt) > openedAt) {
      return <span className="quiet">You can complete this job once it starts.</span>
    }
    return (
      <button type="button" className="button filled" disabled={sending} onClick={complete}>
        Mark as completed
      </button>
    )
  }

  if (job.status === 'CANCELLED') {
    return (
      <li className="cancelled">
        <span className="stop-time">{time(job.startsAt)}</span>
        <div className="card">
          <p>
            <s>{job.serviceName}</s>, {job.customer.name}
          </p>
          <b>Cancelled by the customer</b>
        </div>
      </li>
    )
  }
  return (
    <li className={completed ? 'completed' : undefined}>
      <span className="stop-time">
        {time(job.startsAt)} – {time(job.endsAt)}
      </span>
      <div className="card">
        <h2>
          <span>{job.serviceName}</span> <span>{price(job.priceCents)}</span>
        </h2>
        <p>
          <b>{job.customer.name}</b>
        </p>
        <p>
          <a href={`tel:${job.customer.phone}`}>{job.customer.phone}</a>
        </p>
        <p>
          <a href={mapLink(job.customer.address)} target="_blank" rel="noreferrer">
            {job.customer.address}
          </a>
        </p>
        {failed && (
          <p className="notice" role="alert">
            We couldn’t save that. Check your connection and try again.
          </p>
        )}
        <div className="progress">{progress()}</div>
      </div>
    </li>
  )
}

function mapLink(address: string): string {
  return `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query: address })}`
}
