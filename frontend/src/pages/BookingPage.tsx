import { useState } from 'react'
import { cancelBooking, findBooking, type Booking } from '../api/bookingApi'
import { ApiError } from '../api/http'
import { JobTimes } from '../components/JobTimes'
import { PageTitle } from '../components/PageTitle'
import { TryAgain } from '../components/TryAgain'
import { dateOf, fullDate, price, time } from '../format'
import { useLoaded } from '../useLoaded'

interface BookingPageProps {
  token: string
  onBookAnother: () => void
}

/** What a customer sees when they open their private link. */
export function BookingPage({ token, onBookAnother }: BookingPageProps) {
  const booking = useLoaded(token, (signal) => findBooking(token, signal))

  if (booking.state === 'loading') {
    return <p className="quiet">Loading your booking…</p>
  }
  if (booking.state === 'failed') {
    return booking.error instanceof ApiError && booking.error.status < 500 ? (
      <LinkNotValid onBookAnother={onBookAnother} />
    ) : (
      <TryAgain what="your booking" onRetry={booking.reload} />
    )
  }
  return booking.value.status === 'CANCELLED' ? (
    <Cancelled booking={booking.value} onBookAnother={onBookAnother} />
  ) : (
    <Active booking={booking.value} token={token} onChanged={booking.reload} />
  )
}

function Active({ booking, token, onChanged }: { booking: Booking; token: string; onChanged: () => void }) {
  const [openedAt] = useState(() => Date.now())
  const [asking, setAsking] = useState(false)
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState<string>()
  const started = booking.status === 'COMPLETED' || Date.parse(booking.startsAt) <= openedAt

  async function cancel() {
    setSending(true)
    setProblem(undefined)
    try {
      await cancelBooking(token)
      onChanged()
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        // It was cancelled elsewhere or the job has started. Loading it again shows which.
        onChanged()
      } else {
        setProblem('We couldn’t cancel your booking. Check your connection and try again.')
        setSending(false)
      }
    }
  }

  function actions() {
    if (started) {
      return <p className="quiet">This job has started, so it can no longer be cancelled.</p>
    }
    if (!asking) {
      return (
        <button type="button" className="button" onClick={() => setAsking(true)}>
          Cancel booking
        </button>
      )
    }
    return (
      <>
        <p>
          <b>Cancel this booking?</b> Someone else will be able to book the time.
        </p>
        {problem && (
          <p className="notice" role="alert">
            {problem}
          </p>
        )}
        <div className="buttons">
          <button type="button" className="button danger" disabled={sending} onClick={cancel}>
            Yes, cancel it
          </button>
          <button type="button" className="button" disabled={sending} onClick={() => setAsking(false)}>
            Keep booking
          </button>
        </div>
      </>
    )
  }

  return (
    <div className="narrow">
      <PageTitle>Your booking</PageTitle>
      <div className="card">
        <h2>
          {booking.serviceName}, {price(booking.priceCents)}
        </h2>
        <JobTimes startsAt={booking.startsAt} endsAt={booking.endsAt} />
        {actions()}
      </div>
    </div>
  )
}

function Cancelled({ booking, onBookAnother }: { booking: Booking; onBookAnother: () => void }) {
  return (
    <div className="narrow">
      <PageTitle>Booking cancelled</PageTitle>
      <p className="lead">
        {booking.serviceName} on {fullDate(dateOf(booking.startsAt))} at {time(booking.startsAt)} is cancelled. There’s
        nothing else you need to do.
      </p>
      <button type="button" className="button" onClick={onBookAnother}>
        Book another time
      </button>
    </div>
  )
}

function LinkNotValid({ onBookAnother }: { onBookAnother: () => void }) {
  return (
    <div className="narrow">
      <PageTitle>This link doesn’t work</PageTitle>
      <p className="lead">Check that you copied the whole link from your confirmation page.</p>
      <button type="button" className="button" onClick={onBookAnother}>
        Make a new booking
      </button>
    </div>
  )
}
