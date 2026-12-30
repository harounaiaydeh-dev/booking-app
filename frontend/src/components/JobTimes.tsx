import { dateOf, fullDate, time } from '../format'

/** The day of the job, then when it starts and ends, drawn as two stops on a route. */
export function JobTimes({ startsAt, endsAt }: { startsAt: string; endsAt: string }) {
  return (
    <>
      <div>{fullDate(dateOf(startsAt))}</div>
      <ol className="route">
        <li>
          <b>{time(startsAt)}</b>
          <br />
          We arrive at your address
        </li>
        <li>
          <b>{time(endsAt)}</b>
          <br />
          Your car is finished
        </li>
      </ol>
    </>
  )
}
