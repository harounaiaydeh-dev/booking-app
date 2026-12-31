import type { WeeklyHours } from '../api/bookingApi'
import { openingHours } from '../openingHours'

/** The hours come from the detailer’s own settings, so this answer is never out of date. */
export function GoodToKnow({ hours }: { hours: WeeklyHours | undefined }) {
  return (
    <section className="good-to-know" id="questions" tabIndex={-1} aria-labelledby="questions-title">
      <h2 id="questions-title">Good to know</h2>
      <dl>
        <div>
          <dt>Can I cancel?</dt>
          <dd>Yes, any time before the job starts. You do it yourself with your private link.</dd>
        </div>
        <div>
          <dt>Do I need an account?</dt>
          <dd>No. You only give your address, name, phone number and email.</dd>
        </div>
        <div>
          <dt>Will I get an email?</dt>
          <dd>Not yet. After booking you get a private link, so save it.</dd>
        </div>
        <div>
          <dt>When and where do you work?</dt>
          <dd>{hours && openingHours(hours)} We come to addresses in Toronto.</dd>
        </div>
      </dl>
    </section>
  )
}
