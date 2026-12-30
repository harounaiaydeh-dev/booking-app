import { useEffect, useRef, useState, type FormEvent } from 'react'
import { bookJob, findOpenTimes, type Confirmation, type Service } from '../api/bookingApi'
import { ApiError } from '../api/http'
import { FIELDS, fieldsToFix, NO_DETAILS, type CustomerField } from '../customerDetails'
import { endOf, price, time, today } from '../format'
import { useLoaded } from '../useLoaded'
import { CustomerForm } from './CustomerForm'
import { DayPicker } from './DayPicker'
import { JobTimes } from './JobTimes'
import { ServicePicker } from './ServicePicker'
import { TimePicker } from './TimePicker'
import { TryAgain } from './TryAgain'

interface BookingFormProps {
  services: Service[]
  onBooked: (confirmation: Confirmation) => void
}

export function BookingForm({ services, onBooked }: BookingFormProps) {
  const [service, setService] = useState(services[0])
  const [date, setDate] = useState(today)
  const [wantedTime, setWantedTime] = useState<string>()
  const [customer, setCustomer] = useState(NO_DETAILS)
  const [toFix, setToFix] = useState<CustomerField[]>([])
  const [timeProblem, setTimeProblem] = useState<string>()
  const [sendProblem, setSendProblem] = useState<string>()
  const [sending, setSending] = useState(false)
  const timeNotice = useRef<HTMLParagraphElement>(null)

  const serviceId = service?.id ?? 0
  const openTimes = useLoaded(`${serviceId} ${date}`, (signal) => findOpenTimes(serviceId, date, signal))
  // A chosen time only counts while it is still open for the chosen service and day.
  const startsAt =
    openTimes.state === 'ready' ? openTimes.value.find((openTime) => openTime === wantedTime) : undefined

  useEffect(() => {
    if (timeProblem) {
      timeNotice.current?.scrollIntoView({ block: 'center' })
    }
  }, [timeProblem])

  if (!service) {
    return <p>There are no services to book at the moment.</p>
  }

  function chooseTime(newTime: string) {
    setWantedTime(newTime)
    setTimeProblem(undefined)
  }

  function chooseDate(newDate: string) {
    setDate(newDate)
    setTimeProblem(undefined)
  }

  function askToFix(fields: CustomerField[]) {
    setToFix(fields)
    if (fields[0]) {
      document.getElementById(fields[0])?.focus()
    }
  }

  function explain(error: unknown, triedTime: string) {
    if (error instanceof ApiError && (error.status === 409 || error.status === 422)) {
      setTimeProblem(
        `${time(triedTime)} ${error.status === 409 ? 'has just been taken' : 'can no longer be booked'}. ` +
          'Your details are still here. Please choose another time.',
      )
      openTimes.reload()
    } else if (error instanceof ApiError && error.fields.length > 0) {
      askToFix(FIELDS.filter((field) => error.fields.includes(`customer.${field}`)))
    } else {
      setSendProblem('We couldn’t confirm your booking. Check your connection and try again.')
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSendProblem(undefined)
    if (!service || !startsAt) {
      setTimeProblem('Choose a time for your booking.')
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
      explain(error, startsAt)
      setSending(false)
    }
  }

  return (
    <form className="columns" noValidate onSubmit={submit}>
      <div>
        <ServicePicker services={services} chosen={service} onChoose={setService} />
        <fieldset>
          <legend>Choose a day and time</legend>
          <DayPicker chosen={date} onChoose={chooseDate} />
          {timeProblem && (
            <p className="notice" role="alert" ref={timeNotice}>
              {timeProblem}
            </p>
          )}
          {openTimes.state === 'loading' && <p className="quiet times-loading">Loading times…</p>}
          {openTimes.state === 'failed' && <TryAgain what="the times" onRetry={openTimes.reload} />}
          {openTimes.state === 'ready' && (
            <TimePicker
              date={date}
              times={openTimes.value}
              chosen={startsAt}
              onChoose={chooseTime}
              onChooseDate={chooseDate}
            />
          )}
          <p className="quiet">All times are Toronto time.</p>
        </fieldset>
        <CustomerForm customer={customer} toFix={toFix} onChange={setCustomer} />
      </div>

      <aside className="card summary" aria-label="Your booking">
        <h2>{service.name}</h2>
        {startsAt ? (
          <JobTimes startsAt={startsAt} endsAt={endOf(startsAt, service.durationMinutes)} />
        ) : (
          <div>Choose a time to continue</div>
        )}
        <div className="total">
          <span>Total</span>
          <span>{price(service.priceCents)}</span>
        </div>
        {sendProblem && (
          <p className="notice" role="alert">
            {sendProblem}
          </p>
        )}
        <button className="main-button" disabled={sending}>
          {sending ? 'Booking…' : 'Book this time'}
        </button>
        <p className="quiet">You can cancel any time before the job starts.</p>
      </aside>
    </form>
  )
}
