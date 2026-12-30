import { useState } from 'react'
import type { Confirmation } from '../api/bookingApi'
import { JobTimes } from '../components/JobTimes'
import { PageTitle } from '../components/PageTitle'
import { dateOf, fullDate, price, time } from '../format'

interface BookedPageProps {
  confirmation: Confirmation
  onOpenBooking: () => void
}

export function BookedPage({ confirmation, onOpenBooking }: BookedPageProps) {
  const { serviceName, priceCents, startsAt, endsAt } = confirmation
  const link = window.location.href
  const [copyResult, setCopyResult] = useState('')

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link)
      setCopyResult('Link copied.')
    } catch {
      setCopyResult('Your browser didn’t allow copying. Select the link and copy it yourself.')
    }
  }

  return (
    <div className="narrow">
      <PageTitle>You’re booked</PageTitle>
      <p className="lead">
        See you on {fullDate(dateOf(startsAt))} at {time(startsAt)}.
      </p>
      <div className="card">
        <h2>
          {serviceName}, {price(priceCents)}
        </h2>
        <JobTimes startsAt={startsAt} endsAt={endsAt} />
      </div>
      <section>
        <h2>Save your private link</h2>
        <p>
          Use it to see or cancel this booking. We don’t send emails yet, so this page is the only place you’ll get it.
        </p>
        <div className="link">
          <input readOnly aria-label="Private link" value={link} onFocus={(event) => event.target.select()} />
          <button type="button" className="button" onClick={copyLink}>
            Copy link
          </button>
        </div>
        <p className="quiet" role="status">
          {copyResult}
        </p>
        <button type="button" className="text-button" onClick={onOpenBooking}>
          Open my booking
        </button>
      </section>
    </div>
  )
}
