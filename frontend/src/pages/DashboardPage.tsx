import { findStats, type Stats } from '../api/detailerApi'
import { PageTitle } from '../components/PageTitle'
import { RevenueChart } from '../components/RevenueChart'
import { TryAgain } from '../components/TryAgain'
import { month, plural, price } from '../format'
import { useLoaded } from '../useLoaded'

export function DashboardPage() {
  const stats = useLoaded('stats', findStats)
  return (
    <>
      <PageTitle>Dashboard</PageTitle>
      {stats.state === 'loading' && <p className="quiet">Loading your figures…</p>}
      {stats.state === 'failed' && <TryAgain what="your figures" onRetry={stats.reload} />}
      {stats.state === 'ready' && <Figures stats={stats.value} />}
    </>
  )
}

function Figures({ stats }: { stats: Stats }) {
  const months = stats.revenue.map((revenue) => revenue.month)
  const period = [months.at(0), months.at(-1)].map((name = '') => `${month(name)} ${name.slice(0, 4)}`).join(' to ')
  const total = stats.revenue.reduce((sum, revenue) => sum + revenue.cents, 0)

  return (
    <>
      <p className="lead">The last 12 months, {period}.</p>
      {stats.customers === 0 ? (
        <div className="empty narrow">
          <b>No completed jobs yet.</b>
          Your figures will appear here after you mark your first job as completed.
        </div>
      ) : (
        <div className="panels">
          <section className="card wide">
            <h2>Revenue from completed jobs</h2>
            <p className="figure">{price(total)}</p>
            <RevenueChart revenue={stats.revenue} />
          </section>
          <PopularServices services={stats.popularServices} />
          <section className="card">
            <h2>Repeat customers</h2>
            <p className="figure">{percent(stats.repeatCustomers, stats.customers)}</p>
            {stats.repeatCustomers} of {plural(stats.customers, 'customer')} had more than one job.
          </section>
          <section className="card">
            <h2>Cancelled bookings</h2>
            <p className="figure">{percent(stats.cancelledBookings, stats.bookings)}</p>
            {stats.cancelledBookings} of {plural(stats.bookings, 'booking')} {wasOrWere(stats.cancelledBookings)}{' '}
            cancelled.
          </section>
        </div>
      )}
    </>
  )
}

function PopularServices({ services }: { services: Stats['popularServices'] }) {
  const most = Math.max(...services.map((service) => service.jobs))
  return (
    <section className="card wide">
      <h2>Most popular services</h2>
      <p className="quiet">Completed jobs</p>
      <dl className="popular">
        {services.map(({ name, jobs }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              <i style={{ width: `${(jobs / most) * 80}%` }} />
              {jobs}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function percent(part: number, whole: number): string {
  return `${Math.round((part / whole) * 100)}%`
}

function wasOrWere(count: number): string {
  return count === 1 ? 'was' : 'were'
}
