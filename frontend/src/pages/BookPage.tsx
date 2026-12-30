import { listServices, type Confirmation } from '../api/bookingApi'
import { BookingForm } from '../components/BookingForm'
import { PageTitle } from '../components/PageTitle'
import { TryAgain } from '../components/TryAgain'
import { useLoaded } from '../useLoaded'

export function BookPage({ onBooked }: { onBooked: (confirmation: Confirmation) => void }) {
  const services = useLoaded('services', listServices)

  return (
    <>
      <PageTitle focus={false}>Car detailing at your door</PageTitle>
      <p className="lead">Choose a service and a time. We drive to you, so there’s nothing to drop off.</p>
      {services.state === 'loading' && <p className="quiet">Loading services…</p>}
      {services.state === 'failed' && <TryAgain what="the services" onRetry={services.reload} />}
      {services.state === 'ready' && <BookingForm services={services.value} onBooked={onBooked} />}
    </>
  )
}
