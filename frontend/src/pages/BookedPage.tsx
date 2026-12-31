import { useState } from 'react'
import type { Confirmation } from '../api/bookingApi'
import { NumberPlate, ON_BOOKED_PHONE, ON_BOOKED_WIDE } from '../car/NumberPlate'
import { Photo } from '../car/Photo'
import { BOOKED } from '../car/pictures'
import { PageTitle } from '../components/PageTitle'
import { TopBar } from '../components/TopBar'
import { dateOf, fullDate, plateDate, price, time } from '../format'
import './BookedPage.css'

interface BookedPageProps {
  confirmation: Confirmation
  onOpenBooking: () => void
}

export function BookedPage({ confirmation, onOpenBooking }: BookedPageProps) {
  const { serviceName, priceCents, startsAt, endsAt } = confirmation
  const date = dateOf(startsAt)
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
    <main className="customer-page booked-page">
      <div className="scene">
        <TopBar />
        <Photo picture={BOOKED} alt={`The Audi, spotless, with ${plateDate(date)} on its number plate`} />
        <NumberPlate className="wide" text={plateDate(date)} on={ON_BOOKED_WIDE} />
        <NumberPlate className="narrow" text={plateDate(date)} on={ON_BOOKED_PHONE} />
        <PageTitle>{'You’re\nbooked'}</PageTitle>
      </div>
      <p className="see-you">
        See you on {fullDate(date)} at {time(startsAt)}.
      </p>
      <div className="facts">
        <section className="job">
          <h2>Your booking</h2>
          <div>
            <b>{serviceName}</b>
            <p>{fullDate(date)}</p>
            <p>
              {time(startsAt)} to {time(endsAt)}
            </p>
          </div>
          <strong>{price(priceCents)}</strong>
        </section>
        <section>
          <h2>Save your private link</h2>
          <p>
            Use it to see or cancel this booking. We don’t send emails yet, so this page is the only place you’ll get
            it.
          </p>
          <div className="link">
            <input readOnly aria-label="Private link" value={link} onFocus={(event) => event.target.select()} />
            <button type="button" onClick={copyLink}>
              Copy link
            </button>
          </div>
          <div className="below">
            <p role="status">{copyResult}</p>
            <button type="button" onClick={onOpenBooking}>
              Open my booking
            </button>
          </div>
        </section>
      </div>
    </main>
  )
}
