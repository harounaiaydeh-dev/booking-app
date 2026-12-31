import { listServices } from '../api/bookingApi'
import { findSchedule } from '../api/detailerApi'
import { Photo } from '../car/Photo'
import { STRIP } from '../car/pictures'
import { DaysOffEditor } from '../components/DaysOffEditor'
import { HoursEditor } from '../components/HoursEditor'
import { PageTitle } from '../components/PageTitle'
import { ServiceEditor } from '../components/ServiceEditor'
import { TryAgain } from '../components/TryAgain'
import { TwoPanels } from '../components/TwoPanels'
import { useLoaded } from '../useLoaded'
import './SettingsPage.css'

export function SettingsPage() {
  const settings = useLoaded('settings', (signal) => Promise.all([listServices(signal), findSchedule(signal)]))
  const [services, schedule] = settings.state === 'ready' ? settings.value : []

  const yellow = (
    <>
      <div className="intro">
        <PageTitle>{'Services\nand hours'}</PageTitle>
        <p className="lead">Changes apply to new bookings. Jobs already booked keep their price and time.</p>
      </div>
      {schedule && (
        <>
          <DaysOffEditor saved={schedule.daysOff} />
          <div className="strip">
            <Photo picture={STRIP.clean} />
          </div>
        </>
      )}
    </>
  )

  return (
    <TwoPanels className="settings-page" yellow={yellow}>
      {services && schedule ? (
        <div className="black-panel">
          <section>
            <h2>Services</h2>
            <div className="services">
              {services.map((service) => (
                <ServiceEditor key={service.id} service={service} />
              ))}
            </div>
          </section>
          <HoursEditor saved={schedule.hours} />
        </div>
      ) : (
        <div className="black-panel quiet">
          {settings.state === 'failed' ? (
            <TryAgain what="your services and hours" onRetry={settings.reload} />
          ) : (
            <p className="loading">Loading your services and hours…</p>
          )}
        </div>
      )}
    </TwoPanels>
  )
}
