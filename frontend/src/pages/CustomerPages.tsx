// First, so that each page’s own styles can change the shared ones.
import './CustomerPages.css'
import { useState } from 'react'
import type { ChosenJob, Confirmation } from '../api/bookingApi'
import { NO_DETAILS } from '../customerDetails'
import { fade } from '../fade'
import type { GoTo } from '../usePath'
import { BookedPage } from './BookedPage'
import { BookingPage } from './BookingPage'
import { DetailsPage } from './DetailsPage'
import { MainPage } from './MainPage'

/** The part of the main page where a job is chosen. */
const CHOOSE_PATH = '/#book'
const DETAILS_PATH = '/details'
const BOOKING_PATH = '/booking/'

/** “/” for the main page, where a job is chosen, “/details” to finish booking it, and “/booking/{token}” for the customer’s private link. */
export function CustomerPages({ path, goTo }: { path: string; goTo: GoTo }) {
  // Kept here, so going back and forth between the two booking pages loses nothing.
  const [job, setJob] = useState<ChosenJob>()
  const [customer, setCustomer] = useState(NO_DETAILS)
  const [justBooked, setJustBooked] = useState<Confirmation>()

  function askForDetails(chosen: ChosenJob) {
    goTo(DETAILS_PATH, () => setJob(chosen))
  }

  function showConfirmation(confirmation: Confirmation) {
    // The private link becomes the page’s own address, so refreshing the page cannot lose it.
    goTo(BOOKING_PATH + confirmation.cancelToken, () => {
      setJustBooked(confirmation)
      setJob(undefined)
      setCustomer(NO_DETAILS)
    })
  }

  if (path.startsWith(BOOKING_PATH)) {
    const token = path.slice(BOOKING_PATH.length)
    return justBooked?.cancelToken === token ? (
      <BookedPage confirmation={justBooked} onOpenBooking={() => fade(() => setJustBooked(undefined), 'forward')} />
    ) : (
      <BookingPage key={token} token={token} onBookAnother={() => goTo(CHOOSE_PATH)} />
    )
  }
  if (path === DETAILS_PATH && job) {
    return (
      <DetailsPage
        job={job}
        customer={customer}
        onChangeTime={(startsAt) => setJob({ ...job, startsAt })}
        onChangeCustomer={setCustomer}
        onBack={() => goTo(CHOOSE_PATH)}
        onBooked={showConfirmation}
      />
    )
  }
  // The key makes a link to a part of the page work from any other address, too.
  return <MainPage key={path} chosen={job} onChosen={askForDetails} />
}
