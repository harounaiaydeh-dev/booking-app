import { useEffect, useState } from 'react'
import type { Confirmation } from './api/bookingApi'
import { BookedPage } from './pages/BookedPage'
import { BookingPage } from './pages/BookingPage'
import { BookPage } from './pages/BookPage'

const BOOKING_PATH = '/booking/'

/** There are only two addresses, “/” and “/booking/{token}”, so the app does not need a routing library. */
export function App() {
  const [path, setPath] = useState(window.location.pathname)
  const [justBooked, setJustBooked] = useState<Confirmation>()

  useEffect(() => {
    const followBackButton = () => {
      setJustBooked(undefined)
      setPath(window.location.pathname)
    }
    window.addEventListener('popstate', followBackButton)
    return () => window.removeEventListener('popstate', followBackButton)
  }, [])

  function goTo(newPath: string) {
    window.history.pushState(null, '', newPath)
    window.scrollTo(0, 0)
    setPath(newPath)
  }

  function showConfirmation(confirmation: Confirmation) {
    setJustBooked(confirmation)
    // The private link becomes the page’s own address, so refreshing the page cannot lose it.
    goTo(BOOKING_PATH + confirmation.cancelToken)
  }

  function page() {
    if (!path.startsWith(BOOKING_PATH)) {
      return <BookPage onBooked={showConfirmation} />
    }
    if (justBooked) {
      return <BookedPage confirmation={justBooked} onOpenBooking={() => setJustBooked(undefined)} />
    }
    const token = path.slice(BOOKING_PATH.length)
    return <BookingPage key={token} token={token} onBookAnother={() => goTo('/')} />
  }

  return (
    <>
      <header className="brand">Detail Booking</header>
      <main>{page()}</main>
    </>
  )
}
