import { useLayoutEffect } from 'react'
import {
  findHours,
  findNextOpenTime,
  listServices,
  type ChosenJob,
  type Service,
  type WeeklyHours,
} from '../api/bookingApi'
import { Photo } from '../car/Photo'
import { DETAILS, HERO, STILL_DIRTY } from '../car/pictures'
import { usePrepared } from '../car/usePrepared'
import { DragToClean } from '../components/DragToClean'
import { GoodToKnow } from '../components/GoodToKnow'
import { JobPicker } from '../components/JobPicker'
import { Link } from '../components/Link'
import { OurWork } from '../components/OurWork'
import { PageTitle } from '../components/PageTitle'
import { TopBar } from '../components/TopBar'
import { TryAgain } from '../components/TryAgain'
import { dateOf, fullDate, price, time } from '../format'
import { openDays } from '../openingHours'
import { useLoaded } from '../useLoaded'
import './MainPage.css'

const NEXT_PICTURES = [DETAILS.clean, DETAILS.dirty]

interface Business {
  services: Service[]
  hours: WeeklyHours
  /** For the first service. Undefined when nothing is open. */
  nextOpenTime: string | undefined
}

async function loadBusiness(signal: AbortSignal): Promise<Business> {
  const [services, hours] = await Promise.all([listServices(signal), findHours(signal)])
  const nextOpenTime = services[0] && (await findNextOpenTime(services[0].id, signal))
  return { services, hours, nextOpenTime }
}

interface MainPageProps {
  /** Set when the customer comes back to change it. */
  chosen: ChosenJob | undefined
  onChosen: (job: ChosenJob) => void
}

/** Everything a customer wants to know, with step one of booking in the middle of it. */
export function MainPage({ chosen, onChosen }: MainPageProps) {
  const business = useLoaded('business', loadBusiness)
  const { services, hours, nextOpenTime } = business.state === 'ready' ? business.value : {}
  usePrepared(NEXT_PICTURES)
  useOpenedPart(chosen ? 'book' : window.location.hash.slice(1))

  return (
    <>
      <main className="customer-page main-page">
        <div className="scene hero">
          <TopBar />
          <PageTitle tab="Mobile car detailing in Toronto" focus={false}>
            {'Drag the\ndirt off'}
          </PageTitle>
          <p className="lead">We detail your car at your address in Toronto, while you stay home.</p>
          <DragToClean
            car={HERO}
            what="the car"
            start={56}
            alt="A grey Audi RS6, clean on the left and muddy on the right"
          />
        </div>
        <div className="at-a-glance">
          <dl>
            <div>
              <dt>Next open time</dt>
              <dd>
                {services && (nextOpenTime ? `${fullDate(dateOf(nextOpenTime))}, ${time(nextOpenTime)}` : 'Fully booked')}
              </dd>
            </div>
            <div>
              <dt>Prices</dt>
              <dd>{services?.[0] && `From ${price(services[0].priceCents)}`}</dd>
            </div>
            <div>
              <dt>Open</dt>
              <dd>{hours && openDays(hours)}</dd>
            </div>
          </dl>
          <Link to="/#book" className="book-link">
            Book a time
          </Link>
        </div>
        <OurWork />
        <section className="booking" id="book" tabIndex={-1} aria-label="Services and booking">
          {business.state === 'loading' && <p className="waiting loading">Loading services…</p>}
          {business.state === 'failed' && (
            <div className="waiting">
              <TryAgain what="the services" onRetry={business.reload} />
            </div>
          )}
          {services && (
            <JobPicker services={services} nextOpenTime={nextOpenTime} chosen={chosen} onChosen={onChosen} />
          )}
        </section>
        <GoodToKnow hours={hours} />
        <section className="still-dirty">
          <Photo picture={STILL_DIRTY} />
          <h2>
            Still <br />
            dirty?
          </h2>
          <Link to="/#book" className="book-link">
            Book a time
          </Link>
        </section>
      </main>
      <footer className="page-end">
        <b>Detail Booking</b>
        <p>Already booked? Open the private link you saved.</p>
        <Link to="/detailer">For the detailer</Link>
      </footer>
    </>
  )
}

/** Starts at one part of the page, for example after “Book a time” on another page. */
function useOpenedPart(id: string) {
  useLayoutEffect(() => {
    const part = document.getElementById(id)
    part?.scrollIntoView({ behavior: 'instant' })
    part?.focus({ preventScroll: true })
    // Only when the page opens. After that, the customer decides where they are.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
