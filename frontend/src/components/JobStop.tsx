import { useState } from 'react'
import { completeJob, type Job } from '../api/detailerApi'
import { ApiError } from '../api/http'
import { cssVariables } from '../cssVariables'
import { minutesOf, price, time } from '../format'

interface JobStopProps {
  job: Job
  onCompleted: () => void
  /** Called when the job turns out to have been completed or cancelled in another window. */
  onChangedElsewhere: () => void
}

/** One stop on the day’s route. */
export function JobStop({ job, onCompleted, onChangedElsewhere }: JobStopProps) {
  const [openedAt] = useState(() => Date.now())
  const [justCompleted, setJustCompleted] = useState(false)
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(false)

  const { serviceName, priceCents, startsAt, endsAt, status, customer } = job
  const minutes = minutesOf(endsAt) - minutesOf(startsAt)

  async function complete() {
    setSending(true)
    setFailed(false)
    try {
      await completeJob(job.id)
      setJustCompleted(true)
      onCompleted()
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        // Loading the day again shows whether it was completed or cancelled.
        onChangedElsewhere()
        setSending(false)
      } else {
        setFailed(true)
        setSending(false)
      }
    }
  }

  if (status === 'CANCELLED') {
    return (
      <li className="stop cancelled">
        <p className="when">
          <b>{time(startsAt)}</b>
        </p>
        <div className="job">
          <p>
            <s>{serviceName}</s>, {customer.name}
          </p>
          <b className="progress">Cancelled by the customer</b>
        </div>
      </li>
    )
  }

  const progress = status === 'COMPLETED' ? 'done' : Date.parse(startsAt) <= openedAt ? 'started' : 'next'
  return (
    <li className={`stop ${progress}`}>
      <p className="when">
        <b>{time(startsAt)}</b> – {time(endsAt)}
      </p>
      <div className={`job ${sizeOf(minutes)}`} style={cssVariables({ '--minutes': minutes })}>
        <h2>{serviceName}</h2>
        <span className="price">{price(priceCents)}</span>
        {failed && (
          <p className="message" role="alert">
            We couldn’t save that. Check your connection and try again.
          </p>
        )}
        <div className="customer">
          <b>{customer.name}</b>
          <a href={`tel:${customer.phone}`}>{customer.phone}</a>
          <a href={mapLink(customer.address)} target="_blank" rel="noreferrer">
            {customer.address}
          </a>
        </div>
        <div className="progress">
          {progress === 'done' && (
            // The button that had the focus is gone, so the result takes it.
            <b tabIndex={-1} ref={(result) => (justCompleted ? result?.focus() : undefined)}>
              ✓ Completed
            </b>
          )}
          {progress === 'started' && (
            <button type="button" disabled={sending} onClick={complete}>
              Mark as completed
            </button>
          )}
          {progress === 'next' && 'You can complete this job once it starts.'}
        </div>
      </div>
    </li>
  )
}

/** Longer jobs are drawn taller, which leaves room for larger text. */
function sizeOf(minutes: number): string {
  if (minutes >= 180) {
    return 'long very-long'
  }
  return minutes >= 120 ? 'long' : ''
}

function mapLink(address: string): string {
  return `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query: address })}`
}
