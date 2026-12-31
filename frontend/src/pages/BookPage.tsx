import { listServices, type ChosenJob } from '../api/bookingApi'
import { CLOSE_UPS, DETAILS } from '../car/pictures'
import { usePrepared } from '../car/usePrepared'
import { DragToClean } from '../components/DragToClean'
import { JobPicker } from '../components/JobPicker'
import { TryAgain } from '../components/TryAgain'
import { useLoaded } from '../useLoaded'
import './BookPage.css'

const NEXT_PICTURES = [DETAILS.clean, DETAILS.dirty]

interface BookPageProps {
  /** Set when the customer comes back to change it. */
  chosen: ChosenJob | undefined
  onChosen: (job: ChosenJob) => void
}

/** Step one of booking: which service, which day and what time. */
export function BookPage({ chosen, onChosen }: BookPageProps) {
  const services = useLoaded('services', listServices)
  usePrepared(NEXT_PICTURES)

  return (
    <main className="customer-page book-page">
      <DragToClean returning={chosen !== undefined} />
      {services.state === 'loading' && <p className="waiting loading">Loading services…</p>}
      {services.state === 'failed' && (
        <div className="waiting">
          <TryAgain what="the services" onRetry={services.reload} />
        </div>
      )}
      {services.state === 'ready' && (
        <JobPicker services={services.value} chosen={chosen} onChosen={onChosen}>
          <CloseUps />
        </JobPicker>
      )}
    </main>
  )
}

function CloseUps() {
  return (
    <div className="close-ups">
      {CLOSE_UPS.map(({ file, label }) => (
        <figure key={file}>
          <img src={file} alt="" loading="lazy" />
          <figcaption className={label === 'After' ? 'after' : undefined}>{label}</figcaption>
        </figure>
      ))}
    </div>
  )
}
