import { useState } from 'react'
import type { Confirmation } from '../api/bookingApi'
import { BookedPage } from './BookedPage'
import { BookingPage } from './BookingPage'
import { BookPage } from './BookPage'

const BOOKING_PATH = '/booking/'

/** “/” to book, and “/booking/{token}” for the customer’s private link. */
export function CustomerPages({ path, goTo }: { path: string; goTo: (path: string) => void }) {
  const [justBooked, setJustBooked] = useState<Confirmation>()

  function showConfirmation(confirmation: Confirmation) {
    setJustBooked(confirmation)
    // The private link becomes the page’s own address, so refreshing the page cannot lose it.
    goTo(BOOKING_PATH + confirmation.cancelToken)
  }

  function page() {
    if (!path.startsWith(BOOKING_PATH)) {
      return <BookPage onBooked={showConfirmation} />
    }
    const token = path.slice(BOOKING_PATH.length)
    if (justBooked?.cancelToken === token) {
      return <BookedPage confirmation={justBooked} onOpenBooking={() => setJustBooked(undefined)} />
    }
    return <BookingPage key={token} token={token} onBookAnother={() => goTo('/')} />
  }

  return (
    <>
      <header className="brand">Detail Booking</header>
      <main>{page()}</main>
    </>
  )
}
