// First, so that each page’s own styles can change the shared ones.
import './CustomerPages.css'
import { useState } from 'react'
import type { ChosenJob, Confirmation } from '../api/bookingApi'
import { NO_DETAILS } from '../customerDetails'
import { BookedPage } from './BookedPage'
import { BookingPage } from './BookingPage'
import { BookPage } from './BookPage'
import { DetailsPage } from './DetailsPage'

const DETAILS_PATH = '/details'
const BOOKING_PATH = '/booking/'

/** “/” to choose a job, “/details” to finish booking it, and “/booking/{token}” for the customer’s private link. */
export function CustomerPages({ path, goTo }: { path: string; goTo: (path: string) => void }) {
  // Kept here, so going back and forth between the two booking pages loses nothing.
  const [job, setJob] = useState<ChosenJob>()
  const [customer, setCustomer] = useState(NO_DETAILS)
  const [justBooked, setJustBooked] = useState<Confirmation>()

  function askForDetails(chosen: ChosenJob) {
    setJob(chosen)
    goTo(DETAILS_PATH)
  }

  function showConfirmation(confirmation: Confirmation) {
    setJustBooked(confirmation)
    setJob(undefined)
    setCustomer(NO_DETAILS)
    // The private link becomes the page’s own address, so refreshing the page cannot lose it.
    goTo(BOOKING_PATH + confirmation.cancelToken)
  }

  if (path.startsWith(BOOKING_PATH)) {
    const token = path.slice(BOOKING_PATH.length)
    return justBooked?.cancelToken === token ? (
      <BookedPage confirmation={justBooked} onOpenBooking={() => setJustBooked(undefined)} />
    ) : (
      <BookingPage key={token} token={token} onBookAnother={() => goTo('/')} />
    )
  }
  if (path === DETAILS_PATH && job) {
    return (
      <DetailsPage
        job={job}
        customer={customer}
        onChangeTime={(startsAt) => setJob({ ...job, startsAt })}
        onChangeCustomer={setCustomer}
        onBack={() => goTo('/')}
        onBooked={showConfirmation}
      />
    )
  }
  return <BookPage chosen={job} onChosen={askForDetails} />
}
