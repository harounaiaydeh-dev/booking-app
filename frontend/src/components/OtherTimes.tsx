import { findOpenTimes } from '../api/bookingApi'
import { fullDate, time } from '../format'
import { useLoaded } from '../useLoaded'
import { TryAgain } from './TryAgain'

interface OtherTimesProps {
  serviceId: number
  date: string
  onChoose: (startsAt: string) => void
  onChooseDay: () => void
}

/** What is still open on the same day, after someone else took the customer’s time. */
export function OtherTimes({ serviceId, date, onChoose, onChooseDay }: OtherTimesProps) {
  const openTimes = useLoaded(`${serviceId} ${date}`, (signal) => findOpenTimes(serviceId, date, signal))

  if (openTimes.state === 'loading') {
    return <p className="loading">Loading times…</p>
  }
  if (openTimes.state === 'failed') {
    return <TryAgain what="the times" onRetry={openTimes.reload} />
  }
  return (
    <>
      {openTimes.value.length === 0 && <p>No open times are left on {fullDate(date)}.</p>}
      <div className="other-times" role="group" aria-label="Other times">
        {openTimes.value.map((startsAt) => (
          <button key={startsAt} type="button" onClick={() => onChoose(startsAt)}>
            {time(startsAt)}
          </button>
        ))}
        <button type="button" onClick={onChooseDay}>
          Another day
        </button>
      </div>
    </>
  )
}
