import { useState, type FormEvent } from 'react'
import { findOpenTimes, type ChosenJob, type Service } from '../api/bookingApi'
import { dateOf, duration, fullDate, price, time, today } from '../format'
import { useLoaded } from '../useLoaded'
import { Choice } from './Choice'
import { DayLine } from './DayLine'
import { DayPicker } from './DayPicker'
import { TimePicker } from './TimePicker'
import { TryAgain } from './TryAgain'

interface JobPickerProps {
  services: Service[]
  /** The day that is shown first, so the customer doesn’t start on one that is full. */
  nextOpenTime: string | undefined
  chosen: ChosenJob | undefined
  onChosen: (job: ChosenJob) => void
}

export function JobPicker({ services, nextOpenTime, chosen, onChosen }: JobPickerProps) {
  const [serviceId, setServiceId] = useState(chosen?.service.id ?? services[0]?.id ?? 0)
  const [date, setDate] = useState(() => dateOf(chosen?.startsAt ?? nextOpenTime ?? today()))
  const [wantedTime, setWantedTime] = useState(chosen?.startsAt)
  const [asked, setAsked] = useState(false)

  const service = services.find(({ id }) => id === serviceId) ?? services[0]
  const openTimes = useLoaded(`${serviceId} ${date}`, (signal) => findOpenTimes(serviceId, date, signal))
  const times = openTimes.state === 'ready' ? openTimes.value : []
  // These times are still the ones for the choice before, so they can’t be booked.
  const refreshing = openTimes.state === 'ready' && openTimes.refreshing
  // The wanted time only counts while it is open for the chosen service and day. Otherwise the first open one is picked.
  const startsAt = times.find((open) => open === wantedTime) ?? times[0]

  if (!service) {
    return <p className="waiting">There are no services to book at the moment.</p>
  }

  function chooseDate(newDate: string) {
    setDate(newDate)
    setAsked(false)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    setAsked(true)
    if (service && startsAt && !refreshing) {
      onChosen({ service, startsAt })
    }
  }

  return (
    <>
      <form className="job-picker" onSubmit={submit}>
        <fieldset className="services">
          <legend>
            <h2>What does it need?</h2>
          </legend>
          <p>Pick one, then choose your time right below.</p>
          {services.map((option) => (
            <Choice
              key={option.id}
              group="service"
              value={String(option.id)}
              chosen={option.id === service.id}
              onChoose={() => setServiceId(option.id)}
              className="service"
            >
              <span className="name">{option.name}</span> <span>{option.description}</span>{' '}
              <span className="length">{duration(option.durationMinutes)}</span> <b>{price(option.priceCents)}</b>
            </Choice>
          ))}
        </fieldset>
        <div className="when">
          <fieldset>
            <legend>Which day?</legend>
            <DayPicker chosen={date} onChoose={chooseDate} />
          </fieldset>
          <fieldset>
            <legend>What time should we arrive?</legend>
            {openTimes.state === 'loading' && <p className="quiet loading">Loading times…</p>}
            {openTimes.state === 'failed' && <TryAgain what="the times" onRetry={openTimes.reload} />}
            {openTimes.state === 'ready' && (
              <div className={refreshing ? 'open-times refreshing' : 'open-times'} inert={refreshing} aria-busy={refreshing}>
                <TimePicker
                  date={date}
                  times={times}
                  chosen={startsAt}
                  onChoose={setWantedTime}
                  onChooseDate={chooseDate}
                />
              </div>
            )}
            {asked && (!startsAt || refreshing) && (
              <p className="message light" role="alert">
                Choose a time for your booking.
              </p>
            )}
          </fieldset>
          <div className="total">
            <div>
              <h2>{service.name}</h2>
              <strong>{price(service.priceCents)}</strong>
              <p>
                {fullDate(date)}
                {startsAt && !refreshing && `, ${time(startsAt)}`}
              </p>
            </div>
            <button>Book it</button>
          </div>
        </div>
      </form>
      <DayLine
        times={times}
        chosen={startsAt}
        minutes={service.durationMinutes}
        nothingOpen={openTimes.state === 'ready' && times.length === 0}
        onChoose={setWantedTime}
      />
    </>
  )
}
