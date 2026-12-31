import type { ReactNode } from 'react'
import { findBooking, type Booking } from '../api/bookingApi'
import { ApiError } from '../api/http'
import { NumberPlate, ON_SIDE } from '../car/NumberPlate'
import { Photo } from '../car/Photo'
import { MUDDY_PLATE, SIDE_CLEAN, WIDE } from '../car/pictures'
import { WipedCar } from '../car/WipedCar'
import { CancelBooking } from '../components/CancelBooking'
import { PageTitle } from '../components/PageTitle'
import { TopBar } from '../components/TopBar'
import { TryAgain } from '../components/TryAgain'
import { dateOf, duration, fullDate, minutesOf, plateDate, price, time } from '../format'
import { useLoaded } from '../useLoaded'
import './BookingPage.css'

interface BookingPageProps {
  token: string
  onBookAnother: () => void
}

/** What a customer sees when they open their private link. */
export function BookingPage({ token, onBookAnother }: BookingPageProps) {
  const booking = useLoaded(
    token,
    async (signal) => ({ ...(await findBooking(token, signal)), checkedAt: Date.now() }),
    'back',
  )

  if (booking.state === 'loading') {
    return (
      <Layout car="beside" title={'Your\nbooking'} picture={<Photo picture={SIDE_CLEAN} />}>
        <p className="big loading">Loading your booking…</p>
      </Layout>
    )
  }
  if (booking.state === 'failed') {
    return booking.error instanceof ApiError && booking.error.status < 500 ? (
      <Layout
        car="above"
        title={'This link\ndoesn’t\nwork'}
        picture={<Photo picture={MUDDY_PLATE} alt="A number plate too muddy to read" />}
      >
        <p className="big">Check that you copied the whole link from your confirmation page.</p>
        <button type="button" onClick={onBookAnother}>
          Make a new booking
        </button>
      </Layout>
    ) : (
      <Layout
        car="above"
        title={'Your\nbooking'}
        picture={<Photo picture={WIDE.clean} alt="The Audi with an empty number plate" />}
      >
        <TryAgain what="your booking" onRetry={booking.reload} />
      </Layout>
    )
  }
  return booking.value.status === 'CANCELLED' ? (
    <Cancelled booking={booking.value} onBookAnother={onBookAnother} />
  ) : (
    <Active booking={booking.value} token={token} onChanged={booking.reload} />
  )
}

interface ActiveProps {
  booking: Booking & { checkedAt: number }
  token: string
  onChanged: () => void
}

function Active({ booking, token, onChanged }: ActiveProps) {
  const { serviceName, priceCents, startsAt, endsAt, checkedAt } = booking
  const date = dateOf(startsAt)
  const started = booking.status === 'COMPLETED' || Date.parse(startsAt) <= checkedAt

  const picture = (
    <>
      <Photo picture={SIDE_CLEAN} alt={`The Audi, clean, with ${plateDate(date)} on its number plate`} />
      <NumberPlate text={plateDate(date)} on={ON_SIDE} />
    </>
  )
  return (
    <Layout car="beside" title={'Your\nbooking'} picture={picture}>
      <div className="service">
        <h2>{serviceName}</h2>
        <strong>{price(priceCents)}</strong>
      </div>
      <p className="day">{fullDate(date)}</p>
      <ol className="times">
        <li>
          <b>{time(startsAt)}</b>
          We arrive at your address
          <span className="length">{duration(minutesOf(endsAt) - minutesOf(startsAt))}</span>
        </li>
        <li>
          <b>{time(endsAt)}</b>
          Your car is finished
        </li>
      </ol>
      {started ? (
        <p className="cancel-booking">This job has started, so it can no longer be cancelled.</p>
      ) : (
        <CancelBooking token={token} onChanged={onChanged} />
      )}
    </Layout>
  )
}

function Cancelled({ booking, onBookAnother }: { booking: Booking; onBookAnother: () => void }) {
  const { serviceName, startsAt } = booking
  return (
    // The car is clean for a moment, then the dirt comes back.
    <Layout
      car="above"
      title={'Booking\ncancelled'}
      picture={<WipedCar car={WIDE} cleaned={0} alt="The Audi, dirty again" />}
    >
      <p className="big">
        {serviceName} on {fullDate(dateOf(startsAt))} at {time(startsAt)} is cancelled. There’s nothing else you need to
        do.
      </p>
      <button type="button" onClick={onBookAnother}>
        Book another time
      </button>
    </Layout>
  )
}

interface LayoutProps {
  /** “beside” leaves room for a whole booking, and “above” suits a single message. */
  car: 'beside' | 'above'
  picture: ReactNode
  title: string
  children: ReactNode
}

function Layout({ car, picture, title, children }: LayoutProps) {
  return (
    <main className={`customer-page booking-page ${car}`}>
      <div className="scene">
        <TopBar />
        <div className="car">{picture}</div>
        <PageTitle>{title}</PageTitle>
      </div>
      <div className="panel">{children}</div>
    </main>
  )
}
