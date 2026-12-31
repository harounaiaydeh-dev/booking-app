import { findStats, type Stats } from '../api/detailerApi'
import { Photo } from '../car/Photo'
import { SIDE_DIRTY } from '../car/pictures'
import { PageTitle } from '../components/PageTitle'
import { RevenueChart } from '../components/RevenueChart'
import { TryAgain } from '../components/TryAgain'
import { TwoPanels } from '../components/TwoPanels'
import { cssVariables } from '../cssVariables'
import { month, plural, price } from '../format'
import { useLoaded } from '../useLoaded'
import './DashboardPage.css'

export function DashboardPage() {
  const loaded = useLoaded('stats', findStats)
  const stats = loaded.state === 'ready' ? loaded.value : undefined
  const noJobsYet = stats?.customers === 0

  const yellow = (
    <>
      <div className="intro">
        <PageTitle>Dashboard</PageTitle>
        {loaded.state === 'loading' && <p className="lead">Loading your figures…</p>}
        {stats && <p className="lead">The last 12 months, {periodOf(stats)}.</p>}
        {noJobsYet && (
          <p className="no-jobs">
            <b>No completed jobs yet.</b> Your figures will appear here after you mark your first job as completed.
          </p>
        )}
      </div>
      {stats && !noJobsYet && <Figures stats={stats} />}
    </>
  )

  return (
    <TwoPanels className={noJobsYet ? 'dashboard-page empty' : 'dashboard-page'} yellow={yellow}>
      {noJobsYet ? (
        <Photo picture={SIDE_DIRTY} alt="The Audi, still dirty" />
      ) : (
        <div className={stats ? 'black-panel' : 'black-panel quiet'}>
          {loaded.state === 'failed' && <TryAgain what="your figures" onRetry={loaded.reload} />}
          {stats && (
            <>
              <RevenueChart revenue={stats.revenue} />
              <PopularServices services={stats.popularServices} />
            </>
          )}
        </div>
      )}
    </TwoPanels>
  )
}

function Figures({ stats }: { stats: Stats }) {
  const total = price(stats.revenue.reduce((sum, { cents }) => sum + cents, 0))
  return (
    <div className="figures">
      {/* The number of digits decides how large they can be. */}
      <section className="revenue" style={cssVariables({ '--digits': total.length })}>
        <h2>Revenue from completed jobs</h2>
        <b>{total}</b>
      </section>
      <section>
        <h2>Repeat customers</h2>
        <b>{percent(stats.repeatCustomers, stats.customers)}</b>
        <p>
          {stats.repeatCustomers} of {plural(stats.customers, 'customer')} had more than one job.
        </p>
      </section>
      <section>
        <h2>Cancelled bookings</h2>
        <b>{percent(stats.cancelledBookings, stats.bookings)}</b>
        <p>
          {stats.cancelledBookings} of {plural(stats.bookings, 'booking')} {wasOrWere(stats.cancelledBookings)}{' '}
          cancelled.
        </p>
      </section>
    </div>
  )
}

function PopularServices({ services }: { services: Stats['popularServices'] }) {
  const most = Math.max(...services.map((service) => service.jobs))
  return (
    <section className="popular">
      <h2>Most popular services</h2>
      <p>Completed jobs</p>
      <dl>
        {services.map(({ name, jobs }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              {/* Leaves room at the end of the longest bar for its number. */}
              <i style={{ width: `${(jobs / most) * 85}%` }} />
              {jobs}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/** “January 2027 to December 2027” */
function periodOf({ revenue }: Stats): string {
  return [revenue.at(0), revenue.at(-1)]
    .map((end) => end?.month ?? '')
    .map((name) => `${month(name)} ${name.slice(0, 4)}`)
    .join(' to ')
}

function percent(part: number, whole: number): string {
  return `${Math.round((part / whole) * 100)}%`
}

function wasOrWere(count: number): string {
  return count === 1 ? 'was' : 'were'
}
