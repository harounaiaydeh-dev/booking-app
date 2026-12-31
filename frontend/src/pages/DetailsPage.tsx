import { useEffect, useRef, useState, type FormEvent } from 'react'
import { bookJob, type ChosenJob, type Confirmation, type Customer } from '../api/bookingApi'
import { ApiError } from '../api/http'
import { BOOKED, DETAILS } from '../car/pictures'
import { usePrepared } from '../car/usePrepared'
import { WipedCar } from '../car/WipedCar'
import { CustomerFields } from '../components/CustomerFields'
import { OtherTimes } from '../components/OtherTimes'
import { PageTitle } from '../components/PageTitle'
import { HomeLink, MainMenu } from '../components/TopBar'
import { cssVariables } from '../cssVariables'
import { FIELDS, fieldsToFix, type CustomerField } from '../customerDetails'
import { dateOf, endOf, fullDate, price, time, weekday } from '../format'
import { useSettled } from '../useSettled'
import './DetailsPage.css'

/** How much of the car is clean after each good answer. The steps end between its doors and wheels. */
const CLEANED = [0, 27, 51, 74, 100]

const NEXT_PICTURES = [BOOKED]

interface DetailsPageProps {
  job: ChosenJob
  customer: Customer
  onChangeTime: (startsAt: string) => void
  onChangeCustomer: (customer: Customer) => void
  onBack: () => void
  onBooked: (confirmation: Confirmation) => void
}

/** Step two of booking: who the customer is and where the car will be. */
export function DetailsPage(props: DetailsPageProps) {
  const { job, customer, onChangeTime, onChangeCustomer, onBack, onBooked } = props
  const { service, startsAt } = job
  const [toFix, setToFix] = useState<CustomerField[]>([])
  const [timeProblem, setTimeProblem] = useState<string>()
  const [sendProblem, setSendProblem] = useState<string>()
  const [sending, setSending] = useState(false)
  const receipt = useRef<HTMLElement>(null)
  const bookButton = useRef<HTMLButtonElement>(null)

  // Waits for a pause in the typing, so the car isn’t wiped back and forth.
  const goodAnswers = useSettled(FIELDS.length - fieldsToFix(customer).length)
  const cleaned = CLEANED[goodAnswers] ?? 0
  usePrepared(NEXT_PICTURES)

  useEffect(() => {
    if (timeProblem) {
      receipt.current?.scrollIntoView({ block: 'nearest' })
    }
  }, [timeProblem])

  function changeCustomer(field: CustomerField, value: string) {
    const changed = { ...customer, [field]: value }
    onChangeCustomer(changed)
    setToFix(toFix.filter((wrong) => wrong !== field || fieldsToFix(changed).includes(field)))
  }

  function askToFix(fields: CustomerField[]) {
    setToFix(fields)
    if (fields[0]) {
      document.getElementById(fields[0])?.focus()
    }
  }

  function changeTime(newTime: string) {
    onChangeTime(newTime)
    setTimeProblem(undefined)
    bookButton.current?.focus()
  }

  function explain(error: unknown) {
    if (error instanceof ApiError && (error.status === 409 || error.status === 422)) {
      setTimeProblem(
        `${time(startsAt)} ${error.status === 409 ? 'has just been taken' : 'can no longer be booked'}. ` +
          'Your details are still here. Please choose another time.',
      )
    } else if (error instanceof ApiError && error.fields.length > 0) {
      askToFix(FIELDS.filter((field) => error.fields.includes(`customer.${field}`)))
    } else {
      setSendProblem('We couldn’t confirm your booking. Check your connection and try again.')
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSendProblem(undefined)
    if (timeProblem) {
      receipt.current?.scrollIntoView({ block: 'center' })
      receipt.current?.querySelector('button')?.focus({ preventScroll: true })
      return
    }
    const wrong = fieldsToFix(customer)
    askToFix(wrong)
    if (wrong.length > 0) {
      return
    }
    setSending(true)
    try {
      onBooked(await bookJob(service.id, startsAt, customer))
    } catch (error) {
      explain(error)
      setSending(false)
    }
  }

  function buttonText() {
    if (sending) {
      return 'Booking…'
    }
    return timeProblem ? 'Choose another time' : `Book ${weekday(dateOf(startsAt))} at ${time(startsAt)}`
  }

  return (
    <main className="customer-page details-page">
      <div className="car" style={cssVariables({ '--cleaned': `${cleaned}%` })}>
        <MainMenu />
        <WipedCar car={DETAILS} cleaned={cleaned} />
        <div className="edge" hidden={goodAnswers === 0 || goodAnswers === FIELDS.length} />
      </div>

      <aside className={timeProblem ? 'receipt choosing' : 'receipt'} aria-label="Your booking" ref={receipt}>
        {timeProblem && (
          <div className="taken">
            <p className="message" role="alert">
              {timeProblem}
            </p>
            <OtherTimes serviceId={service.id} date={dateOf(startsAt)} onChoose={changeTime} onChooseDay={onBack} />
          </div>
        )}
        <div>
          <h2>{service.name}</h2>
          <p>{fullDate(dateOf(startsAt))}</p>
          {!timeProblem && (
            <p>
              {time(startsAt)} to {time(endOf(startsAt, service.durationMinutes))}
            </p>
          )}
          <button type="button" onClick={onBack}>
            Change
          </button>
        </div>
        <strong>{price(service.priceCents)}</strong>
      </aside>

      <form noValidate onSubmit={submit}>
        <div className="top">
          <HomeLink />
          <button type="button" onClick={onBack}>
            Back
          </button>
        </div>
        <PageTitle>Where’s the car?</PageTitle>
        <p className="lead">Every answer cleans a bit more of it.</p>
        <CustomerFields customer={customer} toFix={toFix} onChange={changeCustomer} />
        {sendProblem && (
          <p className="message" role="alert">
            {sendProblem}
          </p>
        )}
        <button className="send" ref={bookButton} disabled={sending}>
          {buttonText()}
        </button>
        <p className="note">You can cancel any time before the job starts.</p>
      </form>
    </main>
  )
}
