import { listServices } from '../api/bookingApi'
import { findSchedule } from '../api/detailerApi'
import { DaysOffEditor } from '../components/DaysOffEditor'
import { HoursEditor } from '../components/HoursEditor'
import { PageTitle } from '../components/PageTitle'
import { ServiceEditor } from '../components/ServiceEditor'
import { TryAgain } from '../components/TryAgain'
import { useLoaded } from '../useLoaded'

export function SettingsPage() {
  const settings = useLoaded('settings', (signal) => Promise.all([listServices(signal), findSchedule(signal)]))

  function editors() {
    if (settings.state === 'loading') {
      return <p className="quiet">Loading your services and hours…</p>
    }
    if (settings.state === 'failed') {
      return <TryAgain what="your services and hours" onRetry={settings.reload} />
    }
    const [services, schedule] = settings.value
    return (
      <div className="panels">
        <section className="card wide">
          <h2>Services</h2>
          {services.map((service) => (
            <ServiceEditor key={service.id} service={service} />
          ))}
        </section>
        <HoursEditor saved={schedule.hours} />
        <DaysOffEditor saved={schedule.daysOff} />
      </div>
    )
  }

  return (
    <>
      <PageTitle>Services and hours</PageTitle>
      <p className="lead">Changes apply to new bookings. Jobs already booked keep their price and time.</p>
      {editors()}
    </>
  )
}
